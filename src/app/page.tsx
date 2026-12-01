import type { Metadata } from 'next';

import { getArticles, getHomepage, getSiteSettings } from '@/lib/wordpress';

import HeroIntro from '@/components/templates/HeroIntro';
import LatestWidget from '@/components/templates/LatestWidget';

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = await getSiteSettings();
  return { title, description };
}

export default async function HomePage() {
  const [homepage, articles] = await Promise.all([
    getHomepage(),
    getArticles({ limit: 3 }),
  ]);

  return (
    <>
      <HeroIntro content={homepage} />
      <LatestWidget articles={articles} />
    </>
  );
}
