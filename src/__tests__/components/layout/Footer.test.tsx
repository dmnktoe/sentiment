import { render, screen } from '@testing-library/react';

import { getArticles } from '@/lib/wordpress';

import Footer from '@/components/layout/Footer';

import { makeArticles } from '../../fixtures/wordpress';

jest.mock('@/lib/wordpress', () => ({ getArticles: jest.fn() }));

const getArticlesMock = jest.mocked(getArticles);

async function renderFooter() {
  render(await Footer());
}

describe('Footer', () => {
  beforeEach(() => {
    getArticlesMock.mockReset();
  });

  it('lists the four latest articles', async () => {
    getArticlesMock.mockResolvedValue(makeArticles(4));

    await renderFooter();

    expect(getArticlesMock).toHaveBeenCalledWith({ limit: 4 });
    expect(screen.getByRole('link', { name: 'Article 4' })).toHaveAttribute(
      'href',
      '/articles/article-4',
    );
  });

  it('still renders when the CMS is unavailable', async () => {
    getArticlesMock.mockRejectedValue(new Error('CMS request failed'));

    await renderFooter();

    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByText('No articles yet.')).toBeInTheDocument();
  });

  it('links navigation and legal pages', async () => {
    getArticlesMock.mockResolvedValue([]);

    await renderFooter();

    const expected = {
      About: '/about',
      Team: '/team',
      Articles: '/articles',
      Newsletter: '/#newsletter',
      Imprint: '/legal-notice',
      'Privacy Policy': '/privacy',
      'Cookie Policy': '/cookies',
    };
    for (const [name, href] of Object.entries(expected)) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
    }
  });
});
