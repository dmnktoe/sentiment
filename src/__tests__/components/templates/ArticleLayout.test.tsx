import { render, screen } from '@testing-library/react';

import ArticleLayout from '@/components/templates/ArticleLayout';

import { article } from '../../fixtures/wordpress';

describe('ArticleLayout', () => {
  it('renders the title as the only h1', () => {
    render(<ArticleLayout article={article} />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      article.title,
    );
  });

  it('renders the meta line', () => {
    render(<ArticleLayout article={article} />);

    expect(screen.getByText('Dr. Maxi Nebel')).toBeInTheDocument();
    expect(screen.getByText('September 11, 2025')).toBeInTheDocument();
    expect(screen.getByText('3 min read')).toBeInTheDocument();
  });

  it('links categories and tags to their archives', () => {
    render(<ArticleLayout article={article} />);

    expect(screen.getByText('Category:')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Conferences' })).toHaveAttribute(
      'href',
      '/articles/category/conferences',
    );
    expect(
      screen.getByRole('link', { name: 'Human–AI Interaction' }),
    ).toHaveAttribute('href', '/articles/tag/human-ai-interaction');
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute(
      'href',
      '/articles/tag/privacy',
    );
  });

  it('pluralises the category label', () => {
    render(
      <ArticleLayout
        article={{
          ...article,
          categories: [
            ...article.categories,
            { id: 3, name: 'Research', slug: 'research' },
          ],
        }}
      />,
    );

    expect(screen.getByText('Categories:')).toBeInTheDocument();
  });

  it('hides the taxonomy block when there are no terms', () => {
    render(
      <ArticleLayout article={{ ...article, categories: [], tags: [] }} />,
    );

    expect(screen.queryByText(/Category/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Keywords/)).not.toBeInTheDocument();
  });

  it('renders the featured image with its alt text', () => {
    render(<ArticleLayout article={article} />);

    expect(screen.getByAltText('Conference hall')).toBeInTheDocument();
  });

  it('falls back to the title as alt text and skips a missing image', () => {
    const { rerender } = render(
      <ArticleLayout
        article={{ ...article, image: { ...article.image!, alt: '' } }}
      />,
    );
    expect(screen.getByAltText(article.title)).toBeInTheDocument();

    rerender(<ArticleLayout article={{ ...article, image: null }} />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders the HTML content', () => {
    render(<ArticleLayout article={article} />);

    expect(screen.getByText('Our interdisciplinary work.')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Venues' }),
    ).toBeInTheDocument();
  });
});
