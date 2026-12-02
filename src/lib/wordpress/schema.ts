import { z } from 'zod';

import { readingDuration } from '@/lib/get-reading-time';
import { htmlToText } from '@/lib/html';

import type { Article, ArticleSummary } from '@/types/Article';
import type { Homepage } from '@/types/Homepage';
import type { Image } from '@/types/Image';
import type { SiteSettings } from '@/types/SiteSettings';
import type { Term } from '@/types/Term';

const DEFAULT_CATEGORY_SLUG = 'uncategorized';

export function isPublicCategory(term: Term): boolean {
  return term.slug !== DEFAULT_CATEGORY_SLUG;
}

const rendered = z.object({ rendered: z.string() });

const gmtDate = z.string().transform((value) => `${value}Z`);

const authorsSchema = z
  .union([
    z.object({ sentiment_authors: z.string().default('') }),
    z.array(z.unknown()),
  ])
  .transform((meta) => (Array.isArray(meta) ? '' : meta.sentiment_authors));

const mediaSchema = z
  .object({
    source_url: z.url(),
    alt_text: z.string(),
    media_details: z.object({
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    }),
  })
  .transform((media): Image => ({
    url: media.source_url,
    width: media.media_details.width,
    height: media.media_details.height,
    alt: media.alt_text,
  }));

export const termSchema = z
  .object({
    id: z.number(),
    name: z.string(),
    slug: z.string(),
  })
  .transform((term): Term => ({
    id: term.id,
    name: htmlToText(term.name),
    slug: term.slug,
  }));

const embeddedTermSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
  taxonomy: z.string(),
});

const embeddedSchema = z
  .object({
    'wp:featuredmedia': z.array(z.unknown()).optional(),
    'wp:term': z.array(z.array(embeddedTermSchema)).optional(),
  })
  .optional();

type Embedded = z.output<typeof embeddedSchema>;

function featuredImage(embedded: Embedded): Image | null {
  const media = mediaSchema.safeParse(embedded?.['wp:featuredmedia']?.[0]);
  return media.success ? media.data : null;
}

function termsOf(embedded: Embedded, taxonomy: string): Term[] {
  return (embedded?.['wp:term'] ?? [])
    .flat()
    .filter((term) => term.taxonomy === taxonomy)
    .map((term) => termSchema.parse(term));
}

function excerptText(html: string): string {
  return htmlToText(html).replace(/\s*\[…\]$/, '…');
}

export const POST_FIELDS = [
  'id',
  'slug',
  'title',
  'excerpt',
  'content',
  'date_gmt',
  'modified_gmt',
  'meta',
  '_links.wp:featuredmedia',
  '_links.wp:term',
  '_embedded',
].join(',');

export const articleSchema = z
  .object({
    id: z.number(),
    slug: z.string(),
    title: rendered,
    excerpt: rendered,
    content: rendered,
    date_gmt: gmtDate,
    modified_gmt: gmtDate,
    meta: authorsSchema,
    _embedded: embeddedSchema,
  })
  .transform((post): Article => ({
    id: post.id,
    slug: post.slug,
    title: htmlToText(post.title.rendered),
    excerpt: excerptText(post.excerpt.rendered),
    content: post.content.rendered,
    authors: post.meta,
    publishedAt: post.date_gmt,
    modifiedAt: post.modified_gmt,
    readingTime: readingDuration(htmlToText(post.content.rendered)),
    image: featuredImage(post._embedded),
    categories: termsOf(post._embedded, 'category').filter(isPublicCategory),
    tags: termsOf(post._embedded, 'post_tag'),
  }));

export const articleSummarySchema = articleSchema.transform(
  ({
    content: _content,
    modifiedAt: _modifiedAt,
    ...summary
  }): ArticleSummary => summary,
);

export const articleSlugSchema = z
  .object({ slug: z.string() })
  .transform((post) => post.slug);

export const homepageSchema = z
  .object({
    content: rendered,
    _embedded: embeddedSchema,
  })
  .transform((page): Homepage => ({
    heroContent: page.content.rendered,
    heroImage: featuredImage(page._embedded),
  }));

export const siteSettingsSchema = z
  .object({ name: z.string(), description: z.string() })
  .transform((settings): SiteSettings => ({
    title: htmlToText(settings.name),
    description: htmlToText(settings.description),
  }));
