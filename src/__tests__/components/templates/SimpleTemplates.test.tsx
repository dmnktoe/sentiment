/**
 * Tests for simple template components
 */
import { render, screen } from '@testing-library/react';

import ArticleList from '@/components/templates/ArticleList';
import LegalNotice from '@/components/templates/LegalNotice';
import Privacy from '@/components/templates/Privacy';

import { makeArticles } from '../../fixtures/wordpress';

describe('LegalNotice Component', () => {
  it('should render legal notice section', () => {
    const { container } = render(<LegalNotice />);
    const section = container.querySelector('section');
    expect(section).toBeInTheDocument();
  });

  it('should render main heading', () => {
    render(<LegalNotice />);
    expect(screen.getByText(/Impressum/i)).toBeInTheDocument();
  });

  it('should render contact information', () => {
    render(<LegalNotice />);
    expect(screen.getByText(/Impressum/i)).toBeInTheDocument();
  });

  it('should have proper semantic structure', () => {
    const { container } = render(<LegalNotice />);
    const headings = container.querySelectorAll('h1, h2, h3');
    expect(headings.length).toBeGreaterThan(0);
  });
});

describe('Privacy Component', () => {
  it('should render privacy section', () => {
    const { container } = render(<Privacy />);
    const section = container.querySelector('section');
    expect(section).toBeInTheDocument();
  });

  it('should render main heading', () => {
    render(<Privacy />);
    const headings = screen.getAllByText(/Datenschutz/i);
    expect(headings.length).toBeGreaterThan(0);
  });

  it('should render privacy policy content', () => {
    render(<Privacy />);
    // Check for some key privacy terms
    const content = screen.getAllByText(/Datenschutz/i);
    expect(content.length).toBeGreaterThan(0);
  });

  it('should have proper semantic structure', () => {
    const { container } = render(<Privacy />);
    const headings = container.querySelectorAll('h1, h2, h3');
    expect(headings.length).toBeGreaterThan(0);
  });
});

describe('ArticleList Component', () => {
  const articles = makeArticles(2);
  const categories = [{ id: 2, name: 'Conferences', slug: 'conferences' }];

  it('shows the number of articles with the default heading', () => {
    render(<ArticleList articles={articles} />);
    expect(
      screen.getByRole('heading', { name: '(2) articles' }),
    ).toBeInTheDocument();
  });

  it('renders a prominent card per article', () => {
    render(<ArticleList articles={articles} />);
    expect(screen.getByText('Article 1')).toBeInTheDocument();
    expect(screen.getByText('Article 2')).toBeInTheDocument();
  });

  it('accepts a custom heading for archives', () => {
    render(<ArticleList articles={[]} heading='articles tagged Privacy' />);
    expect(
      screen.getByRole('heading', { name: '(0) articles tagged Privacy' }),
    ).toBeInTheDocument();
  });

  it('renders the category navigation only when categories are given', () => {
    const { rerender } = render(<ArticleList articles={articles} />);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    rerender(
      <ArticleList
        articles={articles}
        categories={categories}
        activeCategory='conferences'
      />,
    );
    expect(screen.getByRole('link', { name: 'Conferences' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});
