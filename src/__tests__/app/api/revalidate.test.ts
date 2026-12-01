/**
 * @jest-environment node
 */
import { revalidateTag } from 'next/cache';

import { POST } from '@/app/api/revalidate/route';

const mockEnv = { secret: 'test-secret' as string | undefined };

jest.mock('@/constant/env', () => ({
  get cmsRevalidateSecret() {
    return mockEnv.secret;
  },
}));

jest.mock('next/cache', () => ({ revalidateTag: jest.fn() }));

const revalidateTagMock = jest.mocked(revalidateTag);

function request(body: unknown, authorization?: string) {
  return new Request('http://localhost/api/revalidate', {
    method: 'POST',
    headers: authorization ? { authorization } : {},
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  mockEnv.secret = 'test-secret';
  revalidateTagMock.mockReset();
});

describe('POST /api/revalidate', () => {
  it('revalidates each requested scope once', async () => {
    const response = await POST(
      request({ scopes: ['posts', 'terms', 'posts'] }, 'Bearer test-secret'),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ revalidated: ['posts', 'terms'] });
    expect(revalidateTagMock.mock.calls).toEqual([
      ['wordpress:posts', { expire: 0 }],
      ['wordpress:terms', { expire: 0 }],
    ]);
  });

  it.each([
    ['a missing header', undefined],
    ['a wrong secret', 'Bearer nope'],
    ['a different scheme', 'Basic test-secret'],
  ])('rejects %s', async (_label, authorization) => {
    const response = await POST(request({ scopes: ['posts'] }, authorization));

    expect(response.status).toBe(401);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it.each([
    ['malformed JSON', '{'],
    ['unknown scopes', { scopes: ['users'] }],
    ['an empty scope list', { scopes: [] }],
  ])('rejects %s', async (_label, body) => {
    const response = await POST(request(body, 'Bearer test-secret'));

    expect(response.status).toBe(400);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it('is disabled without a configured secret', async () => {
    mockEnv.secret = undefined;

    const response = await POST(request({ scopes: ['posts'] }, 'Bearer '));

    expect(response.status).toBe(503);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });
});
