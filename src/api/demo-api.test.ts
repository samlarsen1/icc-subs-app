import { statusOfEach } from '@/lib/payments';

import { createDemoApi, type Store } from './demo-api';

function memoryStore(): Store {
  const items = new Map<string, string>();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  };
}

const EVENT = 'sample-1-a';
const arjun = { firstName: 'Arjun', lastName: 'Shah', ageGroup: 'U11' } as const;

describe('demo API', () => {
  it('pays for one child in one session only', async () => {
    const api = createDemoApi(memoryStore(), 'user-1', 'Priya Shah');
    const paid = await api.addChild(arjun);
    await api.addChild({ ...arjun, firstName: 'Maya' });
    const { id, url } = await api.startCheckout(EVENT, [paid.id], 'card');

    expect(url).toBe(`/paid/${id}`);
    expect(await api.getCheckout(id)).toMatchObject({ status: 'paid', totalPence: 600 });
    const statuses = async (eventId: string) =>
      statusOfEach(await api.listChildren(), await api.listMyPayments(), eventId).map(
        (row) => row.status,
      );
    expect(await statuses(EVENT)).toEqual(['paid_card', 'unpaid']);
    expect(await statuses('sample-8-a')).toEqual(['unpaid', 'unpaid']);
  });

  it('refuses to charge twice', async () => {
    const api = createDemoApi(memoryStore(), 'user-1', 'Priya Shah');
    const child = await api.addChild(arjun);
    await api.startCheckout(EVENT, [child.id], 'card');

    await expect(api.startCheckout(EVENT, [child.id], 'card')).rejects.toThrow('has not paid');
    await expect(api.markCashPayment(EVENT, child.id)).rejects.toThrow('already paid');
  });

  it('records who marked a cash payment', async () => {
    const api = createDemoApi(memoryStore(), 'user-1', 'Dan Marsh');
    await expect(api.markCashPayment(EVENT, 'sample-2')).resolves.toMatchObject({
      status: 'paid_cash',
      recordedBy: 'Dan Marsh',
    });
  });

  it('lists what the parent has paid, newest first', async () => {
    let clock = Date.parse('2027-01-05T10:00:00Z');
    const api = createDemoApi(memoryStore(), 'user-1', 'Dan Marsh', {
      now: () => new Date(clock),
    });
    const child = await api.addChild(arjun);
    await api.startCheckout(EVENT, [child.id], 'card');
    clock += 60_000;
    await api.markCashPayment('sample-8-a', child.id);

    expect(await api.listMyPayments()).toMatchObject([
      {
        event: { id: 'sample-8-a' },
        method: 'cash',
        amountPence: 600,
        paidAt: '2027-01-05T10:01:00.000Z',
        recordedBy: 'Dan Marsh',
      },
      { event: { id: EVENT }, method: 'card', amountPence: 600, person: { id: child.id } },
    ]);
  });

  it('leaves other players out of the parent history', async () => {
    const api = createDemoApi(memoryStore(), 'user-1', 'Priya Shah');
    await api.markCashPayment(EVENT, 'sample-2');
    expect(await api.listMyPayments()).toEqual([]);
  });

  it('reads payments saved by an older test build', async () => {
    const store = memoryStore();
    const child = { id: 'child-1', ...arjun };
    store.setItem(
      'subs.demo.user-1',
      JSON.stringify({
        children: [child],
        payments: [{ eventId: EVENT, personId: child.id, status: 'paid_card' }],
      }),
    );
    const api = createDemoApi(store, 'user-1', 'Priya Shah', {
      now: () => new Date('2027-01-01'),
    });
    expect(await api.listMyPayments()).toMatchObject([
      { id: 'pay-old-1', amountPence: 600, paidAt: '2027-01-01T00:00:00.000Z' },
    ]);
  });

  it('keeps each user separate', async () => {
    const store = memoryStore();
    await createDemoApi(store, 'user-1', 'Priya Shah').addChild(arjun);
    expect(await createDemoApi(store, 'user-2', 'Sam Lee').listChildren()).toEqual([]);
  });

  it('corrects a child, and keeps their payments', async () => {
    const api = createDemoApi(memoryStore(), 'user-1', 'Priya Shah');
    const { id } = await api.addChild(arjun);
    await api.startCheckout(EVENT, [id], 'card');
    await api.updateChild(id, { ...arjun, firstName: ' Arjan ' });
    expect(await api.listChildren()).toEqual([{ id, ...arjun, firstName: 'Arjan' }]);
    expect(await api.listMyPayments()).toMatchObject([{ person: { firstName: 'Arjan' } }]);
  });

  it('deletes a child only if they have no payments', async () => {
    const api = createDemoApi(memoryStore(), 'user-1', 'Priya Shah');
    const unpaid = await api.addChild(arjun);
    const paid = await api.addChild({ ...arjun, firstName: 'Maya' });
    await api.startCheckout(EVENT, [paid.id], 'card');
    await api.deleteChild(unpaid.id);
    await expect(api.deleteChild(paid.id)).rejects.toThrow('has payments');
    expect(await api.listChildren()).toEqual([paid]);
    // A new child never picks up another child's id, and with it their payments.
    expect((await api.addChild(arjun)).id).not.toBe(paid.id);
  });

  it('needs a name', async () => {
    const api = createDemoApi(memoryStore(), 'user-1', 'Priya Shah');
    await expect(api.addChild({ ...arjun, firstName: '  ' })).rejects.toThrow('Enter a first');
  });
});
