import { formatDate } from '@/lib/format-date';
import { categoryPath, tagPath } from '@/lib/routes';

import WordPressContent from '@/components/helpers/WordPressContent';
import { Container } from '@/components/layout/Container';
import Crossbar from '@/components/templates/Crossbar';
import TermLinks from '@/components/templates/TermLinks';
import { FadeInImage } from '@/components/ui/FadeInImage';
import { Title } from '@/components/ui/typography/Title';

import type { Article } from '@/types/Article';

interface ArticleProps {
  article: Article;
}

function ArticleHeader({ article }: ArticleProps) {
  return (
    <>
      <div className='col-span-4 flex flex-col gap-4'>
        <Title renderAs='h1' size='two' margin={false}>
          {article.title}
        </Title>
      </div>
      <div className='col-span-4 mb-4 grid grid-cols-3 gap-0 text-sm text-primary sm:grid-cols-4'>
        <div>{article.authors}</div>
        <div>
          <time dateTime={article.publishedAt}>
            {formatDate(article.publishedAt)}
          </time>
        </div>
        <div>{article.readingTime}</div>
      </div>
      {(article.categories.length > 0 || article.tags.length > 0) && (
        <dl className='col-span-4 mb-4 text-sm'>
          {article.categories.length > 0 && (
            <div>
              <dt className='inline font-semibold'>
                {article.categories.length > 1 ? 'Categories' : 'Category'}:
              </dt>{' '}
              <dd className='inline'>
                <TermLinks terms={article.categories} href={categoryPath} />
              </dd>
            </div>
          )}
          {article.tags.length > 0 && (
            <div>
              <dt className='inline font-semibold'>Keywords:</dt>{' '}
              <dd className='inline'>
                <TermLinks terms={article.tags} href={tagPath} />
              </dd>
            </div>
          )}
        </dl>
      )}
      <div className='col-span-4'>
        <p className='prose'>{article.excerpt}</p>
      </div>
      {article.image && (
        <div className='col-span-4'>
          <FadeInImage
            src={article.image.url}
            alt={article.image.alt || article.title}
            width={article.image.width}
            height={article.image.height}
            sizes='(min-width: 1024px) 975px, 100vw'
            wrapperClassName='h-[300px]'
            className='block h-full w-full object-cover'
            priority
          />
        </div>
      )}
    </>
  );
}

export default function ArticleLayout({ article }: ArticleProps) {
  return (
    <article className='py-24 sm:py-36'>
      <Container>
        <Crossbar />
        <div className='px-2 sm:px-4'>
          <div className='grid grid-cols-3 gap-0 gap-y-6 sm:grid-cols-4'>
            <ArticleHeader article={article} />
            <div className='col-span-3 sm:col-span-3'>
              <WordPressContent html={article.content} />
            </div>
          </div>
        </div>
      </Container>
    </article>
  );
}
