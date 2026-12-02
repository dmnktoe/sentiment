import type { z } from 'zod';

import { cmsApiUrl } from '@/constant/env';

export const CACHE_SCOPES = ['posts', 'pages', 'terms', 'settings'] as const;

export type CacheScope = (typeof CACHE_SCOPES)[number];

export function cacheTag(scope: CacheScope): string {
  return `wordpress:${scope}`;
}

const REVALIDATE_SECONDS = 3600;
const MAX_PER_PAGE = 100;

type Query = Record<string, string | number | undefined>;

interface CachedRequestOptions {
  scope: CacheScope;
  query?: Query;
}

interface UncachedRequestOptions {
  bearer: string;
  query?: Query;
}

type RequestOptions = CachedRequestOptions | UncachedRequestOptions;

export class WordPressRequestError extends Error {
  constructor(
    readonly status: number,
    readonly url: string,
  ) {
    super(`CMS request failed with status ${status}: ${url}`);
    this.name = 'WordPressRequestError';
  }
}

function buildUrl(path: string, query: Query = {}): string {
  if (!cmsApiUrl) {
    throw new Error('CMS_API_URL is not configured');
  }

  const url = new URL(`${cmsApiUrl.replace(/\/+$/, '')}/wp-json${path}`);
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  return url.toString();
}

function requestInit(options: RequestOptions): RequestInit {
  if ('scope' in options) {
    return {
      headers: { Accept: 'application/json' },
      next: { revalidate: REVALIDATE_SECONDS, tags: [cacheTag(options.scope)] },
    };
  }

  return {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${options.bearer}`,
    },
    cache: 'no-store',
  };
}

async function request(
  path: string,
  options: RequestOptions,
): Promise<Response> {
  const url = buildUrl(path, options.query);
  const response = await fetch(url, requestInit(options));

  if (!response.ok) {
    throw new WordPressRequestError(response.status, url);
  }
  return response;
}

export async function wpGet<T extends z.ZodType>(
  path: string,
  schema: T,
  options: RequestOptions,
): Promise<z.output<T>> {
  const response = await request(path, options);
  return schema.parse(await response.json());
}

export async function wpGetAll<T extends z.ZodType>(
  path: string,
  schema: T,
  options: RequestOptions,
): Promise<z.output<T>[]> {
  const items: z.output<T>[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const response = await request(path, {
      ...options,
      query: { ...options.query, per_page: MAX_PER_PAGE, page },
    });
    const body: unknown = await response.json();
    if (!Array.isArray(body)) {
      throw new Error(`Expected a list from ${path}`);
    }
    items.push(...body.map((item) => schema.parse(item)));
    totalPages = Number(response.headers.get('X-WP-TotalPages') ?? 1);
    page += 1;
  } while (page <= totalPages);

  return items;
}
