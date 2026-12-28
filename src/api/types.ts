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
export type ClubCode = Schemas['ClubCode'];
export type WaitingAccount = Schemas['WaitingAccount'];
export type Member = Schemas['Member'];
/** A role that admins can give and take away. */
export type ChangeableRole = Schemas['ChangeableRole'];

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
  /** Lets the caller in. After a wrong code, the error says how long to wait. */
  joinWithCode(code: string): Promise<Account>;
  /** People waiting to be let in. Coaches and admins only, like approving them. */
  listWaitingAccounts(): Promise<WaitingAccount[]>;
  approveAccount(id: string): Promise<void>;
  /** Everyone who has an account. Admins only, like blocking them. */
  listAccounts(): Promise<Member[]>;
  blockAccount(id: string): Promise<void>;
  unblockAccount(id: string): Promise<void>;
  /** Also lets them in, if they are waiting. Admins only, like taking a role away. */
  giveRole(id: string, role: ChangeableRole): Promise<void>;
  removeRole(id: string, role: ChangeableRole): Promise<void>;
  /** The club code, if there is one. Admins only, like changing it. */
  getClubCode(): Promise<ClubCode | undefined>;
  /** Replaces any code there is now. */
  createClubCode(): Promise<ClubCode>;
  cancelClubCode(): Promise<void>;
  /** Every session, drafts and past ones included. Admins only. */
  listAllEvents(): Promise<ClubEvent[]>;
  createEvent(details: EventDetails): Promise<ClubEvent>;
  updateEvent(id: string, details: EventDetails): Promise<ClubEvent>;
  deleteEvent(id: string): Promise<void>;
}
