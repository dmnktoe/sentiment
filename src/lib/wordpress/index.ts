import { z } from 'zod';

import { WordPressRequestError, wpGet, wpGetAll } from '@/lib/wordpress/client';
import {
  articleSchema,
  articleSlugSchema,
  articleSummarySchema,
  homepageSchema,
  isPublicCategory,
  POST_FIELDS,
  siteSettingsSchema,
  termSchema,
} from '@/lib/wordpress/schema';

import { cmsRevalidateSecret } from '@/constant/env';

import type { Article, ArticleSummary } from '@/types/Article';
import type { Homepage } from '@/types/Homepage';
import type { SiteSettings } from '@/types/SiteSettings';
import type { Term } from '@/types/Term';

const HOME_PAGE_SLUG = 'home';
const TERM_FIELDS = 'id,name,slug';

const POST_QUERY = {
  _embed: 'wp:featuredmedia,wp:term',
  _fields: POST_FIELDS,
  orderby: 'date',
  order: 'desc',
};

type Taxonomy = 'categories' | 'tags';

interface ArticleFilter {
  limit?: number;
  categoryId?: number;
  tagId?: number;
}

export async function getArticles({
  limit,
  categoryId,
  tagId,
}: ArticleFilter = {}): Promise<ArticleSummary[]> {
  const query = { ...POST_QUERY, categories: categoryId, tags: tagId };

  if (limit === undefined) {
    return wpGetAll('/wp/v2/posts', articleSummarySchema, {
      scope: 'posts',
      query,
    });
  }

  return wpGet('/wp/v2/posts', z.array(articleSummarySchema), {
    scope: 'posts',
    query: { ...query, per_page: limit },
  });
}

export async function getArticle(slug: string): Promise<Article | null> {
  const [article] = await wpGet('/wp/v2/posts', z.array(articleSchema), {
    scope: 'posts',
    query: { ...POST_QUERY, slug },
  });
  return article ?? null;
}

export async function getArticlePreview(id: number): Promise<Article | null> {
  if (!cmsRevalidateSecret) {
    throw new Error('CMS_REVALIDATE_SECRET is not configured');
  }

  try {
    return await wpGet(`/sentiment/v1/preview/${id}`, articleSchema, {
      bearer: cmsRevalidateSecret,
    });
  } catch (error) {
    if (error instanceof WordPressRequestError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function getArticleSlugs(): Promise<string[]> {
  return wpGetAll('/wp/v2/posts', articleSlugSchema, {
    scope: 'posts',
    query: { _fields: 'slug' },
  });
}

async function getTerms(taxonomy: Taxonomy): Promise<Term[]> {
  return wpGetAll(`/wp/v2/${taxonomy}`, termSchema, {
    scope: 'terms',
    query: { _fields: TERM_FIELDS, hide_empty: 'true', orderby: 'name' },
  });
}

async function getTerm(taxonomy: Taxonomy, slug: string): Promise<Term | null> {
  const [term] = await wpGet(`/wp/v2/${taxonomy}`, z.array(termSchema), {
    scope: 'terms',
    query: { _fields: TERM_FIELDS, slug },
  });
  return term ?? null;
}

export async function getCategories(): Promise<Term[]> {
  return (await getTerms('categories')).filter(isPublicCategory);
}

export async function getCategory(slug: string): Promise<Term | null> {
  const category = await getTerm('categories', slug);
  return category && isPublicCategory(category) ? category : null;
}

export async function getTags(): Promise<Term[]> {
  return getTerms('tags');
}

export async function getTag(slug: string): Promise<Term | null> {
  return getTerm('tags', slug);
}

export async function getHomepage(): Promise<Homepage> {
  const [homepage] = await wpGet('/wp/v2/pages', z.array(homepageSchema), {
    scope: 'pages',
    query: {
      slug: HOME_PAGE_SLUG,
      _embed: 'wp:featuredmedia',
      _fields: 'content,_links.wp:featuredmedia,_embedded',
    },
  });

  if (!homepage) {
    throw new Error(`CMS page "${HOME_PAGE_SLUG}" is missing`);
  }
  return homepage;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return wpGet('/', siteSettingsSchema, {
    scope: 'settings',
    query: { _fields: 'name,description' },
  });
}
