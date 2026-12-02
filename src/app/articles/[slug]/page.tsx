import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getArticle, getArticleSlugs } from '@/lib/wordpress';

import ArticleLayout from '@/components/templates/ArticleLayout';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getArticleSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const article = await getArticle((await params).slug);
  if (!article) return {};

  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      type: 'article',
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedAt,
      modifiedTime: article.modifiedAt,
      tags: article.tags.map(({ name }) => name),
      images: article.image ? [article.image.url] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();

  return <ArticleLayout article={article} />;
}
