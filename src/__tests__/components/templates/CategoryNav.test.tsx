import { render, screen } from '@testing-library/react';

import CategoryNav from '@/components/templates/CategoryNav';

const categories = [
  { id: 2, name: 'Conferences', slug: 'conferences' },
  { id: 3, name: 'Research', slug: 'research' },
];

describe('CategoryNav', () => {
  it('links every category and the overview', () => {
    render(<CategoryNav categories={categories} />);

    expect(screen.getByRole('link', { name: 'All' })).toHaveAttribute(
      'href',
      '/articles',
    );
    expect(screen.getByRole('link', { name: 'Research' })).toHaveAttribute(
      'href',
      '/articles/category/research',
    );
  });

  it('marks the overview as current by default', () => {
    render(<CategoryNav categories={categories} />);

    expect(screen.getByRole('link', { name: 'All' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Research' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('marks the active category as current', () => {
    render(<CategoryNav categories={categories} activeSlug='research' />);

    expect(screen.getByRole('link', { name: 'Research' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'All' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('renders nothing without categories', () => {
    const { container } = render(<CategoryNav categories={[]} />);

    expect(container).toBeEmptyDOMElement();
  });
});
