import Link from 'next/link';

import { formatDate } from '@/lib/format-date';
import { articlePath } from '@/lib/routes';

import { Title } from '@/components/ui/typography/Title';

import type { ArticleSummary } from '@/types/Article';

interface ArticleCardProps {
  article: ArticleSummary;
  prominent?: boolean;
}

const metaClassName =
  'text-sm text-primary group-hover:text-text group-hover:blur-sm';

export default function ArticleCard({
  article,
  prominent = false,
}: ArticleCardProps) {
  const categories = article.categories.map(({ name }) => name).join(', ');

  if (prominent) {
    return (
      <Link href={articlePath(article.slug)} className='group block'>
        <div className='group grid grid-cols-3 rounded-full py-6 group-hover:bg-primary/20 sm:grid-cols-4'>
          <div className='relative col-span-1'>
            <div className={metaClassName}>
              <time dateTime={article.publishedAt}>
                {formatDate(article.publishedAt)}
              </time>
            </div>
            <div className={metaClassName}>{article.authors}</div>
            {categories && <div className={metaClassName}>{categories}</div>}
          </div>
          <div className='col-span-2 sm:col-span-3 sm:mt-0'>
            <Title size='four' className='font-primary group-hover:underline'>
              {article.title}
            </Title>
            <div className='mt-2 line-clamp-5 text-sm'>{article.excerpt}</div>
            <div className='mt-4 text-sm text-primary group-hover:text-text group-hover:underline'>
              {article.readingTime}
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={articlePath(article.slug)} className='group block'>
      <div className='group grid grid-cols-3 rounded-full py-6 group-hover:bg-primary/20 sm:grid-cols-4'>
        <div className={metaClassName}>{article.authors}</div>
        <div className={metaClassName}>
          <time dateTime={article.publishedAt}>
            {formatDate(article.publishedAt)}
          </time>
        </div>
        <div className={metaClassName}>{article.readingTime}</div>
        <div className='col-span-3 row-start-2 mt-4 sm:col-start-2'>
          <Title size='four' className='font-primary group-hover:underline'>
            {article.title}
          </Title>
          <div className='mt-2 line-clamp-2 text-sm group-hover:blur-sm'>
            {article.excerpt}
          </div>
        </div>
      </div>
    </Link>
  );
}
