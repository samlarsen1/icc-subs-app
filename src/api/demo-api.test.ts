import { createDemoApi, type Store } from './demo-api';

function memoryStore(): Store {
  const items = new Map<string, string>();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  };
}

const EVENT = 'jan-07-u9-u12';
const arjun = { firstName: 'Arjun', lastName: 'Shah', ageGroup: 'U11' } as const;

describe('demo API', () => {
  it('pays for one child in one session only', async () => {
    const api = createDemoApi(memoryStore(), 'user-1', 'Priya Shah');
    const paid = await api.addChild(arjun);
    await api.addChild({ ...arjun, firstName: 'Maya' });
    await api.simulateCardPayment(EVENT, [paid.id]);

    expect((await api.listMyPayments(EVENT)).map((row) => row.status)).toEqual([
      'paid_card',
      'unpaid',
    ]);
    expect((await api.listMyPayments('jan-14-u9-u12'))[0]?.status).toBe('unpaid');
  });

  it('refuses to charge twice', async () => {
    const api = createDemoApi(memoryStore(), 'user-1', 'Priya Shah');
    const child = await api.addChild(arjun);
    await api.simulateCardPayment(EVENT, [child.id]);

    await expect(api.simulateCardPayment(EVENT, [child.id])).rejects.toThrow('has not paid');
    await expect(api.markCashPayment(EVENT, child.id)).rejects.toThrow('already paid');
  });

  it('records who marked a cash payment', async () => {
    const api = createDemoApi(memoryStore(), 'user-1', 'Dan Marsh');
    await expect(api.markCashPayment(EVENT, 'sample-2')).resolves.toMatchObject({
      status: 'paid_cash',
      recordedBy: 'Dan Marsh',
    });
  });

  it('keeps each user separate', async () => {
    const store = memoryStore();
    await createDemoApi(store, 'user-1', 'Priya Shah').addChild(arjun);
    expect(await createDemoApi(store, 'user-2', 'Sam Lee').listChildren()).toEqual([]);
  });

  it('needs a name', async () => {
    const api = createDemoApi(memoryStore(), 'user-1', 'Priya Shah');
    await expect(api.addChild({ ...arjun, firstName: '  ' })).rejects.toThrow('Enter a first');
  });
});
