import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getArticles, getCategories, getCategory } from '@/lib/wordpress';

import ArticleList from '@/components/templates/ArticleList';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  if (!category) return {};

  return { title: `${category.name} - Articles` };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const category = await getCategory((await params).slug);
  if (!category) notFound();

  const [articles, categories] = await Promise.all([
    getArticles({ categoryId: category.id }),
    getCategories(),
  ]);

  return (
    <ArticleList
      articles={articles}
      heading={`articles in ${category.name}`}
      categories={categories}
      activeCategory={category.slug}
    />
  );
}
