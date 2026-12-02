import type { Article, ArticleSummary } from '@/types/Article';
import type { Homepage } from '@/types/Homepage';

export const CMS_URL = 'https://cms.example.org';

export function wpPost(overrides: Record<string, unknown> = {}) {
  return {
    id: 22,
    slug: 'sentiment-goes-conferences',
    title: { rendered: 'Sentiment goes conference&#8217;s &amp; more' },
    excerpt: {
      rendered:
        '<p>The SENTIMENT project is set to present its research [&hellip;]</p>\n',
    },
    content: {
      rendered:
        '<p class="wp-block-paragraph">Our <strong>interdisciplinary</strong> work.</p>\n<h2 class="wp-block-heading">Venues</h2>',
    },
    date_gmt: '2025-09-11T08:47:26',
    modified_gmt: '2025-09-12T10:00:00',
    meta: { sentiment_authors: 'Dr. Maxi Nebel', footnotes: '' },
    _embedded: {
      'wp:featuredmedia': [
        {
          id: 23,
          source_url: `${CMS_URL}/wp-content/uploads/2025/09/conference.jpg`,
          alt_text: 'Conference hall',
          media_details: { width: 2304, height: 1792 },
        },
      ],
      'wp:term': [
        [
          {
            id: 1,
            name: 'Uncategorized',
            slug: 'uncategorized',
            taxonomy: 'category',
          },
          {
            id: 2,
            name: 'Conferences',
            slug: 'conferences',
            taxonomy: 'category',
          },
        ],
        [
          {
            id: 22,
            name: 'Human&#8211;AI Interaction',
            slug: 'human-ai-interaction',
            taxonomy: 'post_tag',
          },
        ],
      ],
    },
    ...overrides,
  };
}

export const articleSummary: ArticleSummary = {
  id: 22,
  slug: 'sentiment-goes-conferences',
  title: 'Sentiment goes conferences',
  excerpt: 'The SENTIMENT project is set to present its research.',
  authors: 'Dr. Maxi Nebel',
  publishedAt: '2025-09-11T08:47:26Z',
  readingTime: '3 min read',
  image: {
    url: `${CMS_URL}/wp-content/uploads/2025/09/conference.jpg`,
    width: 2304,
    height: 1792,
    alt: 'Conference hall',
  },
  categories: [{ id: 2, name: 'Conferences', slug: 'conferences' }],
  tags: [
    { id: 22, name: 'Human–AI Interaction', slug: 'human-ai-interaction' },
    { id: 23, name: 'Privacy', slug: 'privacy' },
  ],
};

export const article: Article = {
  ...articleSummary,
  content: '<p>Our interdisciplinary work.</p><h2>Venues</h2>',
  modifiedAt: '2025-09-12T10:00:00Z',
};

export function makeArticles(count: number): ArticleSummary[] {
  return Array.from({ length: count }, (_, index) => ({
    ...articleSummary,
    id: index + 1,
    slug: `article-${index + 1}`,
    title: `Article ${index + 1}`,
  }));
}

export const homepage: Homepage = {
  heroContent: '<p>SENTIMENT explores privacy and intimacy.</p>',
  heroImage: {
    url: `${CMS_URL}/wp-content/uploads/hero.webp`,
    width: 1600,
    height: 900,
    alt: 'Hero',
  },
};

export function fakeResponse(
  body: unknown,
  {
    status = 200,
    totalPages = 1,
  }: { status?: number; totalPages?: number } = {},
) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (name: string) =>
        name.toLowerCase() === 'x-wp-totalpages' ? String(totalPages) : null,
    },
    json: async () => body,
  };
}
