import type {
  Account,
  Checkout,
  CheckoutSession,
  ClubCode,
  ClubEvent,
  PaymentRecord,
  PaymentStatus,
  Person,
  ServerApi,
  WaitingAccount,
  Member,
} from './types';

/** Expo only inlines EXPO_PUBLIC_ variables that are written out in full like this. */
export const apiUrl = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

interface Problem {
  title?: string;
  detail?: string;
}

/** A refusal from the API. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** Seconds to wait before trying again, if the API said so. */
    readonly retryAfter?: number,
  ) {
    super(message);
  }
}

async function failure(response: Response): Promise<ApiError> {
  const problem = (await response.json().catch(() => ({}))) as Problem;
  const message = [problem.title, problem.detail].filter(Boolean).join('. ');
  return new ApiError(
    message || `The Subs API is not working (${response.status}).`,
    response.status,
    Number(response.headers.get('Retry-After')) || undefined,
  );
}

/** The Subs API, called with the member's access token. */
export function createServerApi(
  baseUrl: string,
  getAccessToken: () => Promise<string>,
  send: typeof fetch = (input, init) => fetch(input, init),
): ServerApi {
  const call = async (method: string, path: string, body?: unknown): Promise<Response> => {
    const headers: Record<string, string> = { Authorization: `Bearer ${await getAccessToken()}` };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    let response: Response;
    try {
      response = await send(`${baseUrl}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new Error('Could not reach the Subs API. Check your connection and try again.');
    }
    if (!response.ok) throw await failure(response);
    return response;
  };
  const read = async <T>(...request: Parameters<typeof call>): Promise<T> =>
    (await (await call(...request)).json()) as T;
  const childPath = (id: string) => `/children/${encodeURIComponent(id)}`;
  const eventPath = (id: string) => `/events/${encodeURIComponent(id)}`;

  return {
    getMe: () => read<Account>('GET', '/me'),
    joinWithCode: (code) => read<Account>('POST', '/me/club-code', { code }),
    listWaitingAccounts: () => read<WaitingAccount[]>('GET', '/waiting-accounts'),
    approveAccount: async (id) => {
      await call('PUT', `/accounts/${encodeURIComponent(id)}/approval`);
    },
    listAccounts: () => read<Member[]>('GET', '/accounts'),
    blockAccount: async (id) => {
      await call('PUT', `/accounts/${encodeURIComponent(id)}/block`);
    },
    unblockAccount: async (id) => {
      await call('DELETE', `/accounts/${encodeURIComponent(id)}/block`);
    },
    giveRole: async (id, role) => {
      await call('PUT', `/accounts/${encodeURIComponent(id)}/roles/${role}`);
    },
    removeRole: async (id, role) => {
      await call('DELETE', `/accounts/${encodeURIComponent(id)}/roles/${role}`);
    },
    getClubCode: async () => {
      try {
        return await read<ClubCode>('GET', '/club-code');
      } catch (reason) {
        if (reason instanceof ApiError && reason.status === 404) return undefined;
        throw reason;
      }
    },
    createClubCode: () => read<ClubCode>('POST', '/club-code'),
    cancelClubCode: async () => {
      await call('DELETE', '/club-code');
    },
    listChildren: () => read<Person[]>('GET', '/children'),
    addChild: (child) => read<Person>('POST', '/children', child),
    updateChild: (id, child) => read<Person>('PUT', childPath(id), child),
    deleteChild: async (id) => {
      await call('DELETE', childPath(id));
    },
    listEvents: () => read<ClubEvent[]>('GET', '/events'),
    startCheckout: (eventId, personIds, method) =>
      read<CheckoutSession>('POST', '/checkout', { eventId, personIds, method }),
    getCheckout: (id) => read<Checkout>('GET', `/checkouts/${encodeURIComponent(id)}`),
    listMyPayments: () => read<PaymentRecord[]>('GET', '/payments'),
    listEventPayments: (id) => read<PaymentStatus[]>('GET', `${eventPath(id)}/payments`),
    markCashPayment: (id, personId) =>
      read<PaymentStatus>('POST', `${eventPath(id)}/cash-payments`, { personId }),
    listAllEvents: () => read<ClubEvent[]>('GET', '/events?scope=all'),
    createEvent: (details) => read<ClubEvent>('POST', '/events', details),
    updateEvent: (id, details) => read<ClubEvent>('PUT', eventPath(id), details),
    deleteEvent: async (id) => {
      await call('DELETE', eventPath(id));
    },
  };
}
