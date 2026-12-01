import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getArticles, getTag, getTags } from '@/lib/wordpress';

import ArticleList from '@/components/templates/ArticleList';

interface TagPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const tags = await getTags();
  return tags.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: TagPageProps): Promise<Metadata> {
  const tag = await getTag((await params).slug);
  if (!tag) return {};

  return { title: `${tag.name} - Articles` };
}

export default async function TagPage({ params }: TagPageProps) {
  const tag = await getTag((await params).slug);
  if (!tag) notFound();

  const articles = await getArticles({ tagId: tag.id });

  return (
    <ArticleList articles={articles} heading={`articles tagged ${tag.name}`} />
  );
}
