import type { PaymentRecord, PaymentStatus } from '@/api/types';

import { allPaid, statusOfEach } from './payments';

const row = (id: string, status: PaymentStatus['status']): PaymentStatus => ({
  person: { id, firstName: 'Arjun', lastName: 'Shah', ageGroup: 'U11' },
  status,
});

describe('allPaid', () => {
  it('needs every child to have paid, by card, bank or cash', () => {
    expect(allPaid([row('1', 'paid_card'), row('2', 'paid_bank'), row('3', 'paid_cash')])).toBe(
      true,
    );
    expect(allPaid([row('1', 'paid_card'), row('2', 'unpaid')])).toBe(false);
  });

  it('keeps sessions on show for a parent with no children yet', () => {
    expect(allPaid([])).toBe(false);
  });
});

describe('statusOfEach', () => {
  it('tells card, bank and cash payments apart', () => {
    const { person } = row('1', 'unpaid');
    for (const method of ['card', 'bank', 'cash'] as const) {
      const payment = { person, event: { id: 'e1' }, method } as PaymentRecord;
      expect(statusOfEach([person], [payment], 'e1')[0].status).toBe(`paid_${method}`);
      expect(statusOfEach([person], [payment], 'e2')[0].status).toBe('unpaid');
    }
  });
});
