import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { checkPreviewAccess } from '@/lib/preview';
import { getArticlePreview } from '@/lib/wordpress';

import { Container } from '@/components/layout/Container';
import ArticleLayout from '@/components/templates/ArticleLayout';
import PreviewBanner from '@/components/templates/PreviewBanner';
import { Paragraph, Title } from '@/components/ui/typography';

import { cmsRevalidateSecret } from '@/constant/env';

interface PreviewPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const metadata: Metadata = {
  title: 'Preview',
  robots: { index: false, follow: false },
};

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PreviewPage({
  params,
  searchParams,
}: PreviewPageProps) {
  const { id } = await params;
  const query = await searchParams;
  const access = checkPreviewAccess(
    { id, expires: single(query.expires), signature: single(query.signature) },
    cmsRevalidateSecret,
  );

  if (access !== 'valid') {
    return (
      <section className='py-24 sm:py-36'>
        <Container>
          <div className='px-2 sm:px-4'>
            <Title size='two'>Preview unavailable</Title>
            <Paragraph>
              {access === 'expired'
                ? 'This preview link has expired.'
                : 'This preview link is invalid.'}{' '}
              Open the preview again from WordPress.
            </Paragraph>
          </div>
        </Container>
      </section>
    );
  }

  const article = await getArticlePreview(Number(id));
  if (!article) notFound();

  return (
    <>
      <ArticleLayout article={article} />
      <PreviewBanner />
    </>
  );
}
