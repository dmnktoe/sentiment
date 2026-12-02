import { render, screen } from '@testing-library/react';

import LatestWidget from '@/components/templates/LatestWidget';

import { makeArticles } from '../../fixtures/wordpress';

describe('LatestWidget', () => {
  it('shows the number of articles in the heading', () => {
    render(<LatestWidget articles={makeArticles(3)} />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Recent Articles (3)' }),
    ).toBeInTheDocument();
  });

  it('renders a card for every article', () => {
    render(<LatestWidget articles={makeArticles(3)} />);

    for (const index of [1, 2, 3]) {
      expect(
        screen.getByRole('link', { name: new RegExp(`Article ${index}`) }),
      ).toHaveAttribute('href', `/articles/article-${index}`);
    }
  });

  it('links to the article overview', () => {
    render(<LatestWidget articles={[]} />);

    expect(
      screen.getByRole('link', { name: /view all articles/i }),
    ).toHaveAttribute('href', '/articles');
    expect(
      screen.getByRole('heading', { name: 'Recent Articles (0)' }),
    ).toBeInTheDocument();
  });
});
