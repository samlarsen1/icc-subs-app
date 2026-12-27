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
export type Checkout = Schemas['Checkout'];
export type CheckoutSession = Schemas['CheckoutSession'];
export type OnlineMethod = Schemas['OnlineMethod'];

/** The caller's own children. */
export interface ChildrenApi {
  listChildren(): Promise<Person[]>;
  addChild(child: NewChild): Promise<Person>;
  updateChild(id: string, child: NewChild): Promise<Person>;
  /** Refused if the child has any payments. */
  deleteChild(id: string): Promise<void>;
}

/** What the member and coach screens use, from the real API or from sample data. */
export interface SubsApi extends ChildrenApi {
  /** Published sessions that have not finished. */
  listEvents(): Promise<ClubEvent[]>;
  /** Starts a payment by card or bank. The member pays at the address it returns. */
  startCheckout(
    eventId: string,
    personIds: string[],
    method: OnlineMethod,
  ): Promise<CheckoutSession>;
  getCheckout(id: string): Promise<Checkout>;
  /** Payments for the caller and their children, newest first. */
  listMyPayments(): Promise<PaymentRecord[]>;
  /** Who has paid for a session. Coaches, treasurers and admins only, like marking cash. */
  listEventPayments(eventId: string): Promise<PaymentStatus[]>;
  markCashPayment(eventId: string, personId: string): Promise<PaymentStatus>;
}

/** The real API, which also has accounts and lets admins manage sessions. */
export interface ServerApi extends SubsApi {
  getMe(): Promise<Account>;
  /** Every session, drafts and past ones included. Admins only. */
  listAllEvents(): Promise<ClubEvent[]>;
  createEvent(details: EventDetails): Promise<ClubEvent>;
  updateEvent(id: string, details: EventDetails): Promise<ClubEvent>;
  deleteEvent(id: string): Promise<void>;
}
