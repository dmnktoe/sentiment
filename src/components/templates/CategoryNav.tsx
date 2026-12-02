import Link from 'next/link';

import clsxm from '@/lib/clsxm';
import { articlesPath, categoryPath } from '@/lib/routes';

import type { Term } from '@/types/Term';

interface CategoryNavProps {
  categories: Term[];
  activeSlug?: string;
}

function CategoryLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={clsxm(
        'rounded-2xl px-2 py-1 text-sm hover:bg-neutral-200/75 hover:text-black focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary dark:hover:bg-neutral-700/75 dark:hover:text-white',
        active && 'bg-black text-white dark:bg-white dark:text-black',
      )}
    >
      {children}
    </Link>
  );
}

export default function CategoryNav({
  categories,
  activeSlug,
}: CategoryNavProps) {
  if (categories.length === 0) return null;

  return (
    <nav aria-label='Article categories' className='mb-12'>
      <ul className='flex flex-wrap gap-x-2 gap-y-2'>
        <li>
          <CategoryLink href={articlesPath} active={activeSlug === undefined}>
            All
          </CategoryLink>
        </li>
        {categories.map((category) => (
          <li key={category.id}>
            <CategoryLink
              href={categoryPath(category.slug)}
              active={category.slug === activeSlug}
            >
              {category.name}
            </CategoryLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
