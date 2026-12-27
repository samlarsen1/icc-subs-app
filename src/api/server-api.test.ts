import { createServerApi } from './server-api';

const details = {
  kind: 'junior_training',
  title: 'Example nets',
  startsAt: '2090-01-31T18:00:00Z',
  pricePence: 600,
  status: 'draft',
} as const;

const setup = (status: number, body?: unknown) => {
  const send = jest.fn(
    async () => new Response(body === undefined ? null : JSON.stringify(body), { status }),
  );
  return { send, api: createServerApi('/api', async () => 'token-1', send) };
};

describe('server API', () => {
  it('sends the access token and the details', async () => {
    const { send, api } = setup(201, { id: 'e1', ...details });
    await expect(api.createEvent(details)).resolves.toEqual({ id: 'e1', ...details });
    expect(send).toHaveBeenCalledWith('/api/events', {
      method: 'POST',
      headers: { Authorization: 'Bearer token-1', 'Content-Type': 'application/json' },
      body: JSON.stringify(details),
    });
  });

  it('escapes ids in the path', async () => {
    const { send, api } = setup(204);
    await api.deleteEvent('a/b?c');
    expect(send).toHaveBeenCalledWith('/api/events/a%2Fb%3Fc', expect.anything());
    await api.deleteChild('a/b');
    expect(send).toHaveBeenLastCalledWith('/api/children/a%2Fb', expect.anything());
  });

  it('shows the reason the API gives', async () => {
    const { api } = setup(400, { title: 'The request was not valid', detail: 'Enter a title.' });
    await expect(api.createEvent(details)).rejects.toThrow('Enter a title.');
  });

  it('copes with an answer that is not from the API', async () => {
    const send = jest.fn(async () => new Response('<html>', { status: 502 }));
    const api = createServerApi('/api', async () => 'token-1', send);
    await expect(api.getMe()).rejects.toThrow('not working (502)');
  });

  it('explains when the API cannot be reached', async () => {
    const send = jest.fn(async () => Promise.reject(new TypeError('Failed to fetch')));
    const api = createServerApi('/api', async () => 'token-1', send);
    await expect(api.getMe()).rejects.toThrow('Could not reach the Subs API');
  });
});
