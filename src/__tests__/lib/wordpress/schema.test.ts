import {
  articleSchema,
  articleSummarySchema,
  homepageSchema,
  siteSettingsSchema,
  termSchema,
} from '@/lib/wordpress/schema';

import { CMS_URL, wpPost } from '../../fixtures/wordpress';

describe('articleSchema', () => {
  it('maps a WordPress post to an article', () => {
    expect(articleSchema.parse(wpPost())).toEqual({
      id: 22,
      slug: 'sentiment-goes-conferences',
      title: 'Sentiment goes conference’s & more',
      excerpt: 'The SENTIMENT project is set to present its research…',
      content: wpPost().content.rendered,
      authors: 'Dr. Maxi Nebel',
      publishedAt: '2025-09-11T08:47:26Z',
      modifiedAt: '2025-09-12T10:00:00Z',
      readingTime: '1 min read',
      image: {
        url: `${CMS_URL}/wp-content/uploads/2025/09/conference.jpg`,
        width: 2304,
        height: 1792,
        alt: 'Conference hall',
      },
      categories: [{ id: 2, name: 'Conferences', slug: 'conferences' }],
      tags: [
        { id: 22, name: 'Human–AI Interaction', slug: 'human-ai-interaction' },
      ],
    });
  });

  it('computes reading time from the content', () => {
    const words = Array.from({ length: 401 }, () => 'word').join(' ');
    const article = articleSchema.parse(
      wpPost({ content: { rendered: `<p>${words}</p>` } }),
    );
    expect(article.readingTime).toBe('3 min read');
  });

  it('defaults authors to an empty string when the meta field is unset', () => {
    expect(articleSchema.parse(wpPost({ meta: {} })).authors).toBe('');
  });

  it('accepts the empty meta list WordPress returns without registered meta', () => {
    expect(articleSchema.parse(wpPost({ meta: [] })).authors).toBe('');
  });

  it('returns no image when the featured media is missing or inaccessible', () => {
    expect(
      articleSchema.parse(wpPost({ _embedded: undefined })).image,
    ).toBeNull();
    expect(
      articleSchema.parse(
        wpPost({
          _embedded: {
            'wp:featuredmedia': [{ code: 'rest_forbidden', message: 'Nope' }],
          },
        }),
      ).image,
    ).toBeNull();
  });

  it('rejects posts without required fields', () => {
    expect(() => articleSchema.parse({ id: 1 })).toThrow();
  });
});

describe('articleSummarySchema', () => {
  it('omits the full content', () => {
    const summary = articleSummarySchema.parse(wpPost());
    expect(summary).not.toHaveProperty('content');
    expect(summary).not.toHaveProperty('modifiedAt');
    expect(summary.readingTime).toBe('1 min read');
  });
});

describe('termSchema', () => {
  it('decodes term names', () => {
    expect(
      termSchema.parse({ id: 5, name: 'Law &amp; Ethics', slug: 'law-ethics' }),
    ).toEqual({ id: 5, name: 'Law & Ethics', slug: 'law-ethics' });
  });
});

describe('homepageSchema', () => {
  it('maps the home page content and featured image', () => {
    const homepage = homepageSchema.parse({
      content: { rendered: '<p>Hero</p>' },
      _embedded: wpPost()._embedded,
    });
    expect(homepage.heroContent).toBe('<p>Hero</p>');
    expect(homepage.heroImage?.alt).toBe('Conference hall');
  });
});

describe('siteSettingsSchema', () => {
  it('maps and decodes the site name and tagline', () => {
    expect(
      siteSettingsSchema.parse({
        name: 'SENTIMENT',
        description: 'Digital. Secure. Sovereign. &amp; more',
      }),
    ).toEqual({
      title: 'SENTIMENT',
      description: 'Digital. Secure. Sovereign. & more',
    });
  });
});
