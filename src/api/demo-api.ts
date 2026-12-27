import type {
  ChildrenApi,
  ClubEvent,
  NewChild,
  PaymentRecord,
  PaymentStatus,
  Person,
  SubsApi,
} from './types';

/** The part of the browser's localStorage this uses, so tests can pass their own. */
export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

interface Payment {
  id: string;
  eventId: string;
  personId: string;
  status: 'paid_card' | 'paid_cash';
  amountPence: number;
  paidAt: string;
  recordedBy?: string;
}

interface DemoState {
  children: Person[];
  payments: Payment[];
}

/** What localStorage may hold: builds before payment history saved no id, amount or time. */
interface StoredState {
  children: Person[];
  payments: (Omit<Payment, 'id' | 'amountPence' | 'paidAt'> &
    Partial<Pick<Payment, 'id' | 'amountPence' | 'paidAt'>>)[];
}

/** Stands in for the parts of the API that do not exist yet. Everything stays in this browser. */
export interface DemoApi extends SubsApi {
  /** Whether each of the caller's children has paid for one event. Not in the contract yet. */
  listChildStatus(eventId: string): Promise<PaymentStatus[]>;
  /** Stands in for Stripe Checkout and its webhook. */
  simulateCardPayment(eventId: string, personIds: string[]): Promise<void>;
  reset(): Promise<void>;
}

const DAY = 24 * 60 * 60 * 1000;

/** Invented sessions, a week apart from tomorrow. Real ones are only ever in the database. */
export function sampleEvents(now: Date): ClubEvent[] {
  return [1, 8].flatMap((days) =>
    ['A', 'B'].map((group, index): ClubEvent => {
      const startsAt = new Date(now.getTime() + days * DAY);
      startsAt.setUTCHours(10 + index, 0, 0, 0);
      return {
        id: `sample-${days}-${group.toLowerCase()}`,
        kind: 'junior_training',
        title: `Example nets, group ${group}`,
        startsAt: startsAt.toISOString(),
        venue: 'Example Sports Hall',
        pricePence: 600,
        status: 'published',
      };
    }),
  );
}

/** Invented players, so the coach list is not empty. */
const SAMPLE_PLAYERS: Person[] = [
  { id: 'sample-1', firstName: 'Toby', lastName: 'Bennett', ageGroup: 'U11' },
  { id: 'sample-2', firstName: 'Leo', lastName: 'Okafor', ageGroup: 'U13' },
  { id: 'sample-3', firstName: 'Ella', lastName: 'Hughes', ageGroup: 'U11' },
];

const EMPTY: DemoState = { children: [], payments: [] };

/** Fills in what older test builds did not save. */
const upgrade = (state: StoredState, paidAt: string): DemoState => ({
  ...state,
  payments: state.payments.map((payment, index) => ({
    ...payment,
    id: payment.id ?? `pay-old-${index + 1}`,
    amountPence: payment.amountPence ?? 600,
    paidAt: payment.paidAt ?? paidAt,
  })),
});

const tidy = (child: NewChild): NewChild => {
  const firstName = child.firstName.trim();
  const lastName = child.lastName.trim();
  if (!firstName || !lastName) throw new Error('Enter a first and last name.');
  return { firstName, lastName, ageGroup: child.ageGroup };
};

export function createDemoApi(
  store: Store,
  userId: string,
  userName: string,
  options: { now?: () => Date; server?: ChildrenApi & Pick<SubsApi, 'listEvents'> } = {},
): DemoApi {
  const now = options.now ?? (() => new Date());
  const listEvents = options.server?.listEvents ?? (async () => sampleEvents(now()));
  const key = `subs.demo.${userId}`;

  const load = (): DemoState => {
    const stored = store.getItem(key);
    return stored ? upgrade(JSON.parse(stored) as StoredState, now().toISOString()) : EMPTY;
  };
  const newPayment = (
    state: DemoState,
    event: ClubEvent,
    personId: string,
    status: Payment['status'],
    recordedBy?: string,
  ): Payment => ({
    id: `pay-${state.payments.length + 1}`,
    eventId: event.id,
    personId,
    status,
    amountPence: event.pricePence,
    paidAt: now().toISOString(),
    recordedBy,
  });
  const save = (state: DemoState) => store.setItem(key, JSON.stringify(state));

  const requireEvent = async (eventId: string) => {
    const event = (await listEvents()).find((item) => item.id === eventId);
    if (!event) throw new Error('No such session.');
    return event;
  };
  const statusOf = (state: DemoState, eventId: string, person: Person): PaymentStatus => {
    const payment = state.payments.find(
      (item) => item.eventId === eventId && item.personId === person.id,
    );
    return payment
      ? { person, status: payment.status, recordedBy: payment.recordedBy }
      : { person, status: 'unpaid' };
  };

  const sampleChildren: ChildrenApi = {
    async listChildren() {
      return load().children;
    },
    async addChild(child) {
      const details = tidy(child);
      const state = load();
      // One more than the highest so far, so a deleted child's id is not used again.
      const last = Math.max(0, ...state.children.map((item) => Number(item.id.split('-')[1])));
      const person: Person = { id: `child-${last + 1}`, ...details };
      save({ ...state, children: [...state.children, person] });
      return person;
    },
    async updateChild(id, child) {
      const person: Person = { id, ...tidy(child) };
      const state = load();
      if (!state.children.some((item) => item.id === id)) throw new Error('No such child.');
      save({
        ...state,
        children: state.children.map((item) => (item.id === id ? person : item)),
      });
      return person;
    },
    async deleteChild(id) {
      const state = load();
      save({ ...state, children: state.children.filter((item) => item.id !== id) });
    },
  };
  const children = options.server ?? sampleChildren;

  return {
    listChildren: children.listChildren,
    addChild: children.addChild,
    updateChild: children.updateChild,
    async deleteChild(id) {
      // Payments are only in this browser for now, so the API cannot check them yet.
      if (load().payments.some((payment) => payment.personId === id)) {
        throw new Error('This child has payments, so they cannot be deleted.');
      }
      await children.deleteChild(id);
    },
    listEvents,
    async listChildStatus(eventId) {
      await requireEvent(eventId);
      const people = await children.listChildren();
      const state = load();
      return people.map((person) => statusOf(state, eventId, person));
    },
    async listEventPayments(eventId) {
      await requireEvent(eventId);
      const people = await children.listChildren();
      const state = load();
      return [...people, ...SAMPLE_PLAYERS].map((person) => statusOf(state, eventId, person));
    },
    async markCashPayment(eventId, personId) {
      const event = await requireEvent(eventId);
      const people = await children.listChildren();
      const state = load();
      const person = [...people, ...SAMPLE_PLAYERS].find((item) => item.id === personId);
      if (!person) throw new Error('No such player.');
      if (statusOf(state, eventId, person).status !== 'unpaid') {
        throw new Error('This person has already paid for this session.');
      }
      const next: DemoState = {
        ...state,
        payments: [...state.payments, newPayment(state, event, personId, 'paid_cash', userName)],
      };
      save(next);
      return statusOf(next, eventId, person);
    },
    async simulateCardPayment(eventId, personIds) {
      const event = await requireEvent(eventId);
      const people = await children.listChildren();
      const state = load();
      const unpaid = people.filter(
        (person) =>
          personIds.includes(person.id) && statusOf(state, eventId, person).status === 'unpaid',
      );
      if (unpaid.length === 0) throw new Error('Choose at least one child who has not paid.');
      const payments = [...state.payments];
      for (const person of unpaid) {
        payments.push(newPayment({ ...state, payments }, event, person.id, 'paid_card'));
      }
      save({ ...state, payments });
    },
    async listMyPayments() {
      const [events, people] = await Promise.all([listEvents(), children.listChildren()]);
      const state = load();
      const records: PaymentRecord[] = [];
      for (const payment of state.payments) {
        const person = people.find((child) => child.id === payment.personId);
        const event = events.find((item) => item.id === payment.eventId);
        if (!person || !event) continue;
        records.push({
          id: payment.id,
          person,
          event,
          amountPence: payment.amountPence,
          method: payment.status === 'paid_card' ? 'card' : 'cash',
          paidAt: payment.paidAt,
          recordedBy: payment.recordedBy,
        });
      }
      return records.sort((a, b) => b.paidAt.localeCompare(a.paidAt));
    },
    async reset() {
      store.removeItem(key);
    },
  };
}
