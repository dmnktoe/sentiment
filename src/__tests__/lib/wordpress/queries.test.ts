import {
  getArticle,
  getArticlePreview,
  getArticles,
  getArticleSlugs,
  getCategories,
  getCategory,
  getHomepage,
  getSiteSettings,
  getTag,
} from '@/lib/wordpress';

import { fakeResponse, wpPost } from '../../fixtures/wordpress';

jest.mock('@/constant/env', () => ({
  cmsApiUrl: 'https://cms.example.org',
  cmsRevalidateSecret: 'shared-secret',
}));

const fetchMock = jest.fn();

function respond(body: unknown, totalPages = 1) {
  fetchMock.mockResolvedValueOnce(fakeResponse(body, { totalPages }));
}

function requestedUrl(call = 0): URL {
  return new URL(fetchMock.mock.calls[call][0]);
}

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock;
});

describe('getArticles', () => {
  it('loads all published posts with embedded media and terms', async () => {
    respond([wpPost()]);

    const articles = await getArticles();

    expect(articles).toHaveLength(1);
    expect(articles[0]).not.toHaveProperty('content');
    const url = requestedUrl();
    expect(url.pathname).toBe('/wp-json/wp/v2/posts');
    expect(url.searchParams.get('_embed')).toBe('wp:featuredmedia,wp:term');
    expect(url.searchParams.get('orderby')).toBe('date');
    expect(url.searchParams.get('per_page')).toBe('100');
  });

  it('requests a single page when limited', async () => {
    respond([wpPost()]);

    await getArticles({ limit: 3 });

    expect(requestedUrl().searchParams.get('per_page')).toBe('3');
    expect(requestedUrl().searchParams.has('page')).toBe(false);
  });

  it('filters by category and tag', async () => {
    respond([]);
    respond([]);

    await getArticles({ categoryId: 2 });
    await getArticles({ tagId: 7 });

    expect(requestedUrl(0).searchParams.get('categories')).toBe('2');
    expect(requestedUrl(1).searchParams.get('tags')).toBe('7');
  });
});

describe('getArticle', () => {
  it('returns the article for a slug', async () => {
    respond([wpPost()]);

    const article = await getArticle('sentiment-goes-conferences');

    expect(article?.content).toContain('interdisciplinary');
    expect(requestedUrl().searchParams.get('slug')).toBe(
      'sentiment-goes-conferences',
    );
  });

  it('returns null for an unknown slug', async () => {
    respond([]);

    expect(await getArticle('missing')).toBeNull();
  });
});

describe('getArticlePreview', () => {
  it('loads the draft uncached with the shared secret', async () => {
    respond(wpPost({ date_gmt: '2026-12-02T10:00:00' }));

    const article = await getArticlePreview(22);

    expect(article?.content).toContain('interdisciplinary');
    expect(requestedUrl().pathname).toBe('/wp-json/sentiment/v1/preview/22');
    expect(fetchMock.mock.calls[0][1]).toEqual({
      headers: {
        Accept: 'application/json',
        Authorization: 'Bearer shared-secret',
      },
      cache: 'no-store',
    });
  });

  it('returns null when the post does not exist', async () => {
    fetchMock.mockResolvedValueOnce(fakeResponse({}, { status: 404 }));

    expect(await getArticlePreview(999)).toBeNull();
  });

  it('propagates other errors', async () => {
    fetchMock.mockResolvedValueOnce(fakeResponse({}, { status: 401 }));

    await expect(getArticlePreview(22)).rejects.toThrow('status 401');
  });
});

describe('getArticleSlugs', () => {
  it('only requests slugs', async () => {
    respond([{ slug: 'a' }, { slug: 'b' }]);

    expect(await getArticleSlugs()).toEqual(['a', 'b']);
    expect(requestedUrl().searchParams.get('_fields')).toBe('slug');
  });
});

describe('categories and tags', () => {
  it('lists non-empty categories without the default category', async () => {
    respond([
      { id: 1, name: 'Uncategorized', slug: 'uncategorized' },
      { id: 2, name: 'Conferences', slug: 'conferences' },
    ]);

    expect(await getCategories()).toEqual([
      { id: 2, name: 'Conferences', slug: 'conferences' },
    ]);
    expect(requestedUrl().searchParams.get('hide_empty')).toBe('true');
  });

  it('does not expose the default category by slug', async () => {
    respond([{ id: 1, name: 'Uncategorized', slug: 'uncategorized' }]);

    expect(await getCategory('uncategorized')).toBeNull();
  });

  it('finds a tag by slug', async () => {
    respond([{ id: 7, name: 'Privacy', slug: 'privacy' }]);

    expect(await getTag('privacy')).toEqual({
      id: 7,
      name: 'Privacy',
      slug: 'privacy',
    });
    expect(requestedUrl().pathname).toBe('/wp-json/wp/v2/tags');
  });
});

describe('getHomepage', () => {
  it('loads the page with the slug "home"', async () => {
    respond([{ content: { rendered: '<p>Hero</p>' } }]);

    expect(await getHomepage()).toEqual({
      heroContent: '<p>Hero</p>',
      heroImage: null,
    });
    expect(requestedUrl().searchParams.get('slug')).toBe('home');
  });

  it('fails when the home page does not exist', async () => {
    respond([]);

    await expect(getHomepage()).rejects.toThrow('CMS page "home" is missing');
  });
});

describe('getSiteSettings', () => {
  it('reads the site title and tagline from the API index', async () => {
    respond({ name: 'SENTIMENT', description: 'Digital. Secure. Sovereign.' });

    expect(await getSiteSettings()).toEqual({
      title: 'SENTIMENT',
      description: 'Digital. Secure. Sovereign.',
    });
    expect(requestedUrl().pathname).toBe('/wp-json/');
  });
});
