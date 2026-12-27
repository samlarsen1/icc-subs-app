import type { PaymentRecord, PaymentStatus, Person } from '@/api/types';

/** Whether each child has paid for one session, from the parent's own payment history. */
export function statusOfEach(
  children: Person[],
  payments: PaymentRecord[],
  eventId: string,
): PaymentStatus[] {
  return children.map((person) => {
    const payment = payments.find(
      (item) => item.event.id === eventId && item.person.id === person.id,
    );
    if (!payment) return { person, status: 'unpaid' };
    return {
      person,
      status: payment.method === 'card' ? 'paid_card' : 'paid_cash',
      recordedBy: payment.recordedBy,
    };
  });
}

/** Whether there is nothing left to pay. With no children yet, there is still something to do. */
export const allPaid = (payments: PaymentStatus[]) =>
  payments.length > 0 && payments.every((payment) => payment.status !== 'unpaid');
