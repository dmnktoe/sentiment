import { render, screen } from '@testing-library/react';

import ArticleCard from '@/components/templates/ArticleCard';

import { articleSummary } from '../../fixtures/wordpress';

describe('ArticleCard', () => {
  it('links to the article', () => {
    render(<ArticleCard article={articleSummary} />);

    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      '/articles/sentiment-goes-conferences',
    );
  });

  it('shows title, excerpt, authors, date and reading time', () => {
    render(<ArticleCard article={articleSummary} />);

    expect(
      screen.getByRole('heading', { name: articleSummary.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(articleSummary.excerpt)).toBeInTheDocument();
    expect(screen.getByText('Dr. Maxi Nebel')).toBeInTheDocument();
    expect(screen.getByText('September 11, 2025')).toHaveAttribute(
      'dateTime',
      '2025-09-11T08:47:26Z',
    );
    expect(screen.getByText('3 min read')).toBeInTheDocument();
  });

  it('lists categories in the prominent variant', () => {
    render(
      <ArticleCard
        article={{
          ...articleSummary,
          categories: [
            { id: 2, name: 'Conferences', slug: 'conferences' },
            { id: 3, name: 'Research', slug: 'research' },
          ],
        }}
        prominent
      />,
    );

    expect(screen.getByText('Conferences, Research')).toBeInTheDocument();
    expect(screen.getByText(articleSummary.excerpt)).toHaveClass(
      'line-clamp-5',
    );
  });

  it('omits the category line when an article has none', () => {
    render(
      <ArticleCard article={{ ...articleSummary, categories: [] }} prominent />,
    );

    expect(screen.queryByText('Conferences')).not.toBeInTheDocument();
  });
});
