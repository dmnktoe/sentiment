import { Fragment } from 'react';

import { Link } from '@/components/ui/Link';

import type { Term } from '@/types/Term';

interface TermLinksProps {
  terms: Term[];
  href: (slug: string) => string;
}

export default function TermLinks({ terms, href }: TermLinksProps) {
  return terms.map((term, index) => (
    <Fragment key={term.id}>
      {index > 0 && ', '}
      <Link href={href(term.slug)} className='text-primary hover:underline'>
        {term.name}
      </Link>
    </Fragment>
  ));
}
