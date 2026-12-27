import type { PaymentStatus } from '@/api/types';

import { allPaid } from './payments';

const row = (id: string, status: PaymentStatus['status']): PaymentStatus => ({
  person: { id, firstName: 'Arjun', lastName: 'Shah', ageGroup: 'U11' },
  status,
});

describe('allPaid', () => {
  it('needs every child to have paid, by card or cash', () => {
    expect(allPaid([row('1', 'paid_card'), row('2', 'paid_cash')])).toBe(true);
    expect(allPaid([row('1', 'paid_card'), row('2', 'unpaid')])).toBe(false);
  });

  it('keeps sessions on show for a parent with no children yet', () => {
    expect(allPaid([])).toBe(false);
  });
});
