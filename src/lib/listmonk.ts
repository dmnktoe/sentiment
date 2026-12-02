import {
  listmonkApiKey,
  listmonkApiUser,
  listmonkBaseUrl,
} from '@/constant/env';

export class ListmonkError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly responseBody: unknown,
  ) {
    super(message);
    this.name = 'ListmonkError';
  }
}

function requireEnv(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function getListmonkConfig() {
  return {
    baseUrl: requireEnv('LISTMONK_BASE_URL', listmonkBaseUrl).replace(
      /\/+$/,
      '',
    ),
    apiUser: requireEnv('LISTMONK_API_USER', listmonkApiUser),
    apiKey: requireEnv('LISTMONK_API_KEY', listmonkApiKey),
  };
}

async function parseJsonBestEffort(res: Response): Promise<unknown> {
  const contentType = res.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    return res.json().catch(() => undefined);
  }
  return res.text().catch(() => undefined);
}

export async function listmonkRequest<T>(
  path: string,
  init: RequestInit & { timeoutMs?: number } = {},
): Promise<T> {
  const { baseUrl, apiUser, apiKey } = getListmonkConfig();
  const { timeoutMs = 10_000, ...requestInit } = init;
  const token = Buffer.from(`${apiUser}:${apiKey}`, 'utf8').toString('base64');

  const res = await fetch(`${baseUrl}${path}`, {
    ...requestInit,
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      Accept: 'application/json',
      ...(requestInit.body ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Basic ${token}`,
      ...requestInit.headers,
    },
  });

  if (!res.ok) {
    throw new ListmonkError(
      `Listmonk request failed: ${res.status} ${res.statusText}`,
      res.status,
      await parseJsonBestEffort(res),
    );
  }

  const json = (await res.json()) as { data: T };
  return json.data;
}

interface ListmonkSubscription {
  id: number;
  subscription_status: 'unconfirmed' | 'confirmed' | 'unsubscribed';
}

export interface ListmonkSubscriber {
  id: number;
  email: string;
  status: 'enabled' | 'disabled' | 'blocklisted';
  lists: ListmonkSubscription[];
}

export type SubscribeOutcome =
  'created' | 'resubscribed' | 'already-confirmed' | 'blocklisted';

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function findSubscriberByEmail(
  email: string,
): Promise<ListmonkSubscriber | null> {
  const params = new URLSearchParams({
    search: `^${escapeRegExp(email)}$`,
    per_page: '10',
  });
  const { results } = await listmonkRequest<{ results: ListmonkSubscriber[] }>(
    `/api/subscribers?${params}`,
  );
  const normalized = email.toLowerCase();
  return (
    results.find(
      (subscriber) => subscriber.email.toLowerCase() === normalized,
    ) ?? null
  );
}

async function createSubscriber(
  email: string,
  listId: number,
): Promise<boolean> {
  try {
    await listmonkRequest('/api/subscribers', {
      method: 'POST',
      body: JSON.stringify({
        email,
        status: 'enabled',
        lists: [listId],
        preconfirm_subscriptions: false,
      }),
    });
    return true;
  } catch (error) {
    if (error instanceof ListmonkError && error.status === 409) return false;
    throw error;
  }
}

export async function subscribe(
  email: string,
  listId: number,
): Promise<SubscribeOutcome> {
  if (await createSubscriber(email, listId)) return 'created';

  const subscriber = await findSubscriberByEmail(email);
  if (!subscriber) {
    throw new Error(
      'Subscriber exists but is not visible to the API user; grant it access to all subscribers',
    );
  }
  if (subscriber.status === 'blocklisted') return 'blocklisted';

  const subscription = subscriber.lists.find(({ id }) => id === listId);
  if (subscription?.subscription_status === 'confirmed') {
    return 'already-confirmed';
  }

  await listmonkRequest('/api/subscribers/lists', {
    method: 'PUT',
    body: JSON.stringify({
      ids: [subscriber.id],
      action: 'add',
      target_list_ids: [listId],
      status: 'unconfirmed',
    }),
  });
  await listmonkRequest(`/api/subscribers/${subscriber.id}/optin`, {
    method: 'POST',
  });
  return 'resubscribed';
}
