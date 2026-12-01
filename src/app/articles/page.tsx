import type { Metadata } from 'next';

import { getArticles, getCategories } from '@/lib/wordpress';

import ArticleList from '@/components/templates/ArticleList';

export const metadata: Metadata = {
  title: 'Articles - Digital. Secure. Sovereign.',
  description:
    'News and research updates from SENTIMENT, part of the German government\'s research framework program on IT security "Digital. Secure. Sovereign".',
};

export default async function ArticlesPage() {
  const [articles, categories] = await Promise.all([
    getArticles(),
    getCategories(),
  ]);

  return <ArticleList articles={articles} categories={categories} />;
}
