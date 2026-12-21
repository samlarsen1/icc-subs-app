import type { components } from './schema';

type Schemas = components['schemas'];

export type Person = Schemas['Person'];
export type NewChild = Schemas['NewChild'];
export type AgeGroup = Schemas['AgeGroup'];
export type ClubEvent = Schemas['Event'];
export type PaymentStatus = Schemas['PaymentStatus'];
export type PaymentRecord = Schemas['PaymentRecord'];

/** The contract's operations that the screens use. */
export interface SubsApi {
  listChildren(): Promise<Person[]>;
  addChild(child: NewChild): Promise<Person>;
  listEvents(): Promise<ClubEvent[]>;
  listEventPayments(eventId: string): Promise<PaymentStatus[]>;
  markCashPayment(eventId: string, personId: string): Promise<PaymentStatus>;
  listMyPayments(): Promise<PaymentRecord[]>;
}
