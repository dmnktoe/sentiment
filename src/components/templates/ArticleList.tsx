import { Container } from '@/components/layout/Container';
import ArticleCard from '@/components/templates/ArticleCard';
import CategoryNav from '@/components/templates/CategoryNav';
import Crossbar from '@/components/templates/Crossbar';
import { Title } from '@/components/ui/typography/Title';

import type { ArticleSummary } from '@/types/Article';
import type { Term } from '@/types/Term';

interface ArticleListProps {
  articles: ArticleSummary[];
  heading?: string;
  categories?: Term[];
  activeCategory?: string;
}

export default function ArticleList({
  articles,
  heading = 'articles',
  categories,
  activeCategory,
}: ArticleListProps) {
  return (
    <section className='py-24 sm:py-36'>
      <Container>
        <Crossbar />
        <div className='px-2 sm:px-4'>
          <Title size='two' className='sm:mb-16'>
            ({articles.length}) {heading}
          </Title>
          {categories && (
            <CategoryNav categories={categories} activeSlug={activeCategory} />
          )}
          <div className='flex flex-col gap-y-16'>
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} prominent />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
