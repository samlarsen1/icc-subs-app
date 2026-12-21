import type { ClubEvent, NewChild, PaymentRecord, PaymentStatus, Person, SubsApi } from './types';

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

/** Stands in for the real API until it exists. Everything stays in this browser. */
export interface DemoApi extends SubsApi {
  /** Whether each of the caller's children has paid for one event. Not in the contract yet. */
  listChildStatus(eventId: string): Promise<PaymentStatus[]>;
  /** Stands in for Stripe Checkout and its webhook. */
  simulateCardPayment(eventId: string, personIds: string[]): Promise<void>;
  reset(): Promise<void>;
}

const nets = (id: string, title: string, startsAt: string): ClubEvent => ({
  id,
  kind: 'junior_training',
  title,
  startsAt,
  pricePence: 600,
});

const EVENTS: ClubEvent[] = ['07', '14', '21', '28'].flatMap((day) => [
  nets(`jan-${day}-u9-u12`, 'Junior winter nets, U9 to U12', `2027-01-${day}T19:30:00Z`),
  nets(`jan-${day}-u13-u15`, 'Junior winter nets, U13 to U15', `2027-01-${day}T20:30:00Z`),
]);

/** Invented players, so the coach list is not empty. */
const SAMPLE_PLAYERS: Person[] = [
  { id: 'sample-1', firstName: 'Toby', lastName: 'Bennett', ageGroup: 'U11' },
  { id: 'sample-2', firstName: 'Leo', lastName: 'Okafor', ageGroup: 'U13' },
  { id: 'sample-3', firstName: 'Ella', lastName: 'Hughes', ageGroup: 'U11' },
];

const initialState = (paidAt: string): DemoState => ({
  children: [],
  payments: EVENTS.map((event) => ({
    id: `pay-sample-${event.id}`,
    eventId: event.id,
    personId: 'sample-1',
    status: 'paid_card',
    amountPence: event.pricePence,
    paidAt,
  })),
});

/** Fills in what older test builds did not save. */
const upgrade = (state: StoredState, paidAt: string): DemoState => ({
  ...state,
  payments: state.payments.map((payment, index) => ({
    ...payment,
    id: payment.id ?? `pay-old-${index + 1}`,
    amountPence:
      payment.amountPence ?? EVENTS.find((event) => event.id === payment.eventId)?.pricePence ?? 0,
    paidAt: payment.paidAt ?? paidAt,
  })),
});

export function createDemoApi(
  store: Store,
  userId: string,
  userName: string,
  now: () => Date = () => new Date(),
): DemoApi {
  const key = `subs.demo.${userId}`;

  const load = (): DemoState => {
    const stored = store.getItem(key);
    const timestamp = now().toISOString();
    return stored ? upgrade(JSON.parse(stored) as StoredState, timestamp) : initialState(timestamp);
  };
  const newPayment = (
    state: DemoState,
    eventId: string,
    personId: string,
    status: Payment['status'],
    recordedBy?: string,
  ): Payment => ({
    id: `pay-${state.payments.length + 1}`,
    eventId,
    personId,
    status,
    amountPence: EVENTS.find((event) => event.id === eventId)?.pricePence ?? 0,
    paidAt: now().toISOString(),
    recordedBy,
  });
  const save = (state: DemoState) => store.setItem(key, JSON.stringify(state));

  const requireEvent = (eventId: string) => {
    if (!EVENTS.some((event) => event.id === eventId)) throw new Error('No such session.');
  };
  const statusOf = (state: DemoState, eventId: string, person: Person): PaymentStatus => {
    const payment = state.payments.find(
      (item) => item.eventId === eventId && item.personId === person.id,
    );
    return payment
      ? { person, status: payment.status, recordedBy: payment.recordedBy }
      : { person, status: 'unpaid' };
  };

  return {
    async listChildren() {
      return load().children;
    },
    async addChild(child: NewChild) {
      const firstName = child.firstName.trim();
      const lastName = child.lastName.trim();
      if (!firstName || !lastName) throw new Error('Enter a first and last name.');
      const state = load();
      const person: Person = {
        id: `child-${state.children.length + 1}`,
        firstName,
        lastName,
        ageGroup: child.ageGroup,
      };
      save({ ...state, children: [...state.children, person] });
      return person;
    },
    async listEvents() {
      return EVENTS;
    },
    async listChildStatus(eventId) {
      requireEvent(eventId);
      const state = load();
      return state.children.map((person) => statusOf(state, eventId, person));
    },
    async listEventPayments(eventId) {
      requireEvent(eventId);
      const state = load();
      return [...state.children, ...SAMPLE_PLAYERS].map((person) =>
        statusOf(state, eventId, person),
      );
    },
    async markCashPayment(eventId, personId) {
      requireEvent(eventId);
      const state = load();
      const person = [...state.children, ...SAMPLE_PLAYERS].find((item) => item.id === personId);
      if (!person) throw new Error('No such player.');
      if (statusOf(state, eventId, person).status !== 'unpaid') {
        throw new Error('This person has already paid for this session.');
      }
      const next: DemoState = {
        ...state,
        payments: [...state.payments, newPayment(state, eventId, personId, 'paid_cash', userName)],
      };
      save(next);
      return statusOf(next, eventId, person);
    },
    async simulateCardPayment(eventId, personIds) {
      requireEvent(eventId);
      const state = load();
      const unpaid = state.children.filter(
        (person) =>
          personIds.includes(person.id) && statusOf(state, eventId, person).status === 'unpaid',
      );
      if (unpaid.length === 0) throw new Error('Choose at least one child who has not paid.');
      const payments = [...state.payments];
      for (const person of unpaid) {
        payments.push(newPayment({ ...state, payments }, eventId, person.id, 'paid_card'));
      }
      save({ ...state, payments });
    },
    async listMyPayments() {
      const state = load();
      const records: PaymentRecord[] = [];
      for (const payment of state.payments) {
        const person = state.children.find((child) => child.id === payment.personId);
        const event = EVENTS.find((item) => item.id === payment.eventId);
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
