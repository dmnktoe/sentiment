import { z } from 'zod';

import {
  cacheTag,
  WordPressRequestError,
  wpGet,
  wpGetAll,
} from '@/lib/wordpress/client';

import { fakeResponse } from '../../fixtures/wordpress';

const mockEnv = { cmsApiUrl: 'https://cms.example.org/' as string | undefined };

jest.mock('@/constant/env', () => ({
  get cmsApiUrl() {
    return mockEnv.cmsApiUrl;
  },
}));

const fetchMock = jest.fn();

beforeEach(() => {
  mockEnv.cmsApiUrl = 'https://cms.example.org/';
  fetchMock.mockReset();
  global.fetch = fetchMock;
});

describe('wpGet', () => {
  it('requests the REST API with query parameters and cache tags', async () => {
    fetchMock.mockResolvedValue(fakeResponse({ name: 'SENTIMENT' }));

    const result = await wpGet('/wp/v2/posts', z.object({ name: z.string() }), {
      scope: 'posts',
      query: { slug: 'a b', categories: undefined, per_page: 3 },
    });

    expect(result).toEqual({ name: 'SENTIMENT' });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://cms.example.org/wp-json/wp/v2/posts?slug=a+b&per_page=3',
      {
        headers: { Accept: 'application/json' },
        next: { revalidate: 3600, tags: ['wordpress:posts'] },
      },
    );
  });

  it('throws a WordPressRequestError for unsuccessful responses', async () => {
    fetchMock.mockResolvedValue(fakeResponse({}, { status: 502 }));

    await expect(
      wpGet('/', z.unknown(), { scope: 'settings' }),
    ).rejects.toEqual(
      new WordPressRequestError(502, 'https://cms.example.org/wp-json/'),
    );
  });

  it('rejects responses that do not match the schema', async () => {
    fetchMock.mockResolvedValue(fakeResponse({ name: 42 }));

    await expect(
      wpGet('/', z.object({ name: z.string() }), { scope: 'settings' }),
    ).rejects.toThrow();
  });

  it('fails fast when the CMS URL is not configured', async () => {
    mockEnv.cmsApiUrl = undefined;

    await expect(
      wpGet('/', z.unknown(), { scope: 'settings' }),
    ).rejects.toThrow('CMS_API_URL is not configured');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('wpGetAll', () => {
  it('follows X-WP-TotalPages until every page is loaded', async () => {
    fetchMock
      .mockResolvedValueOnce(
        fakeResponse([{ id: 1 }, { id: 2 }], { totalPages: 2 }),
      )
      .mockResolvedValueOnce(fakeResponse([{ id: 3 }], { totalPages: 2 }));

    const ids = await wpGetAll(
      '/wp/v2/posts',
      z.object({ id: z.number() }).transform(({ id }) => id),
      { scope: 'posts', query: { _fields: 'id' } },
    );

    expect(ids).toEqual([1, 2, 3]);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'https://cms.example.org/wp-json/wp/v2/posts?_fields=id&per_page=100&page=1',
      'https://cms.example.org/wp-json/wp/v2/posts?_fields=id&per_page=100&page=2',
    ]);
  });

  it('rejects non-list responses', async () => {
    fetchMock.mockResolvedValue(fakeResponse({ code: 'oops' }));

    await expect(
      wpGetAll('/wp/v2/posts', z.unknown(), { scope: 'posts' }),
    ).rejects.toThrow('Expected a list from /wp/v2/posts');
  });
});

describe('cacheTag', () => {
  it('namespaces scopes', () => {
    expect(cacheTag('terms')).toBe('wordpress:terms');
  });
});
