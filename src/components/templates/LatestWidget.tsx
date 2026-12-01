import { Container } from '@/components/layout/Container';
import ArticleCard from '@/components/templates/ArticleCard';
import { Link } from '@/components/ui/Link';
import { Title } from '@/components/ui/typography/Title';

import type { ArticleSummary } from '@/types/Article';

interface LatestWidgetProps {
  articles: ArticleSummary[];
}

export default function LatestWidget({ articles }: LatestWidgetProps) {
  return (
    <>
      <section className='border-t-solid rounded-tl-[5rem] rounded-tr-[5rem] border-t-4 border-primary/30 py-24'>
        <Container>
          <div className='px-2 sm:px-4'>
            <div className='mb-4 grid grid-cols-6 gap-0'>
              <div className='col-span-5'>
                <Title size='two' renderAs='h2' margin={false}>
                  Recent Articles ({articles.length})
                </Title>
              </div>
            </div>
            <div className='flex flex-col gap-4'>
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
            <div className='mt-8 flex justify-start'>
              <Link href='/articles' className='text-xl hover:underline'>
                View{' '}
                <span className='font-secondary italic text-primary'> all</span>{' '}
                articles <span className='font-secondary italic'>»</span>
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
