import type { components } from './schema';

type Schemas = components['schemas'];

export type Person = Schemas['Person'];
export type NewChild = Schemas['NewChild'];
export type AgeGroup = Schemas['AgeGroup'];
export type ClubEvent = Schemas['Event'];
export type EventDetails = Schemas['EventDetails'];
export type Account = Schemas['Account'];
export type PaymentStatus = Schemas['PaymentStatus'];
export type PaymentRecord = Schemas['PaymentRecord'];

/** The caller's own children. */
export interface ChildrenApi {
  listChildren(): Promise<Person[]>;
  addChild(child: NewChild): Promise<Person>;
  updateChild(id: string, child: NewChild): Promise<Person>;
  /** Refused if the child has any payments. */
  deleteChild(id: string): Promise<void>;
}

/** What the real API does today: accounts, children and training sessions. */
export interface ServerApi extends ChildrenApi {
  getMe(): Promise<Account>;
  /** Published sessions that have not finished. */
  listEvents(): Promise<ClubEvent[]>;
  /** Every session, drafts and past ones included. Admins only. */
  listAllEvents(): Promise<ClubEvent[]>;
  createEvent(details: EventDetails): Promise<ClubEvent>;
  updateEvent(id: string, details: EventDetails): Promise<ClubEvent>;
  deleteEvent(id: string): Promise<void>;
}

/** The contract's operations that the member and coach screens use. */
export interface SubsApi extends ChildrenApi {
  listEvents(): Promise<ClubEvent[]>;
  listEventPayments(eventId: string): Promise<PaymentStatus[]>;
  markCashPayment(eventId: string, personId: string): Promise<PaymentStatus>;
  listMyPayments(): Promise<PaymentRecord[]>;
}
