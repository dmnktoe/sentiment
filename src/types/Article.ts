import type { Image } from '@/types/Image';
import type { Term } from '@/types/Term';

export interface ArticleSummary {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  authors: string;
  publishedAt: string;
  readingTime: string;
  image: Image | null;
  categories: Term[];
  tags: Term[];
}

export interface Article extends ArticleSummary {
  content: string;
  modifiedAt: string;
}
