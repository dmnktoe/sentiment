/**
 * @jest-environment node
 */
import { ListmonkError, listmonkRequest, subscribe } from '@/lib/listmonk';

jest.mock('@/constant/env', () => ({
  listmonkBaseUrl: 'https://listmonk.test/',
  listmonkApiUser: 'api',
  listmonkApiKey: 'secret',
}));

const fetchMock = jest.fn();

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function existing(overrides: Record<string, unknown> = {}) {
  return {
    id: 42,
    email: 'jane@example.com',
    status: 'enabled',
    lists: [],
    ...overrides,
  };
}

function calls() {
  return fetchMock.mock.calls.map(([url, init]) => ({
    url: String(url),
    method: init?.method ?? 'GET',
    body: init?.body ? JSON.parse(init.body) : undefined,
  }));
}

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock;
});

describe('listmonkRequest', () => {
  it('authenticates with basic auth and unwraps data', async () => {
    fetchMock.mockResolvedValue(json(200, { data: { ok: true } }));

    await expect(listmonkRequest('/api/health')).resolves.toEqual({ ok: true });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://listmonk.test/api/health');
    expect(init.headers.Authorization).toBe(
      `Basic ${Buffer.from('api:secret').toString('base64')}`,
    );
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it('throws a ListmonkError with status and body', async () => {
    fetchMock.mockResolvedValue(json(403, { message: 'forbidden' }));

    await expect(listmonkRequest('/api/subscribers')).rejects.toMatchObject({
      name: 'ListmonkError',
      status: 403,
      responseBody: { message: 'forbidden' },
    });
  });
});

describe('subscribe', () => {
  it('creates a new subscriber with an unconfirmed subscription', async () => {
    fetchMock.mockResolvedValue(json(200, { data: existing() }));

    await expect(subscribe('jane@example.com', 3)).resolves.toBe('created');

    expect(calls()).toEqual([
      {
        url: 'https://listmonk.test/api/subscribers',
        method: 'POST',
        body: {
          email: 'jane@example.com',
          status: 'enabled',
          lists: [3],
          preconfirm_subscriptions: false,
        },
      },
    ]);
  });

  it('re-adds an existing subscriber and sends a new opt-in mail', async () => {
    fetchMock
      .mockResolvedValueOnce(json(409, { message: 'E-mail already exists' }))
      .mockResolvedValueOnce(
        json(200, {
          data: {
            results: [
              existing({
                lists: [{ id: 3, subscription_status: 'unsubscribed' }],
              }),
            ],
          },
        }),
      )
      .mockResolvedValueOnce(json(200, { data: true }))
      .mockResolvedValueOnce(json(200, { data: true }));

    await expect(subscribe('jane@example.com', 3)).resolves.toBe(
      'resubscribed',
    );

    const [, lookup, add, optin] = calls();
    expect(new URL(lookup.url).searchParams.get('search')).toBe(
      '^jane@example\\.com$',
    );
    expect(add).toEqual({
      url: 'https://listmonk.test/api/subscribers/lists',
      method: 'PUT',
      body: {
        ids: [42],
        action: 'add',
        target_list_ids: [3],
        status: 'unconfirmed',
      },
    });
    expect(optin).toMatchObject({
      url: 'https://listmonk.test/api/subscribers/42/optin',
      method: 'POST',
    });
  });

  it('escapes regular expression characters in the lookup', async () => {
    fetchMock
      .mockResolvedValueOnce(json(409, {}))
      .mockResolvedValueOnce(
        json(200, {
          data: {
            results: [
              existing({ email: 'a+b@example.com' }),
              existing({ id: 7, email: 'other@example.com' }),
            ],
          },
        }),
      )
      .mockImplementation(async () => json(200, { data: true }));

    await subscribe('a+b@example.com', 3);

    const [, lookup, add] = calls();
    expect(new URL(lookup.url).searchParams.get('search')).toBe(
      '^a\\+b@example\\.com$',
    );
    expect(add.body.ids).toEqual([42]);
  });

  it('leaves confirmed subscriptions untouched', async () => {
    fetchMock.mockResolvedValueOnce(json(409, {})).mockResolvedValueOnce(
      json(200, {
        data: {
          results: [
            existing({ lists: [{ id: 3, subscription_status: 'confirmed' }] }),
          ],
        },
      }),
    );

    await expect(subscribe('jane@example.com', 3)).resolves.toBe(
      'already-confirmed',
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('never re-subscribes blocklisted addresses', async () => {
    fetchMock
      .mockResolvedValueOnce(json(409, {}))
      .mockResolvedValueOnce(
        json(200, { data: { results: [existing({ status: 'blocklisted' })] } }),
      );

    await expect(subscribe('jane@example.com', 3)).resolves.toBe('blocklisted');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('fails when an existing subscriber is not visible to the API user', async () => {
    fetchMock
      .mockResolvedValueOnce(json(409, {}))
      .mockResolvedValueOnce(json(200, { data: { results: [] } }));

    await expect(subscribe('jane@example.com', 3)).rejects.toThrow(
      'not visible to the API user',
    );
  });

  it('propagates other listmonk errors', async () => {
    fetchMock.mockImplementation(async () => json(500, { message: 'boom' }));

    await expect(subscribe('jane@example.com', 3)).rejects.toBeInstanceOf(
      ListmonkError,
    );
  });
});
