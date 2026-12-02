import { render, screen } from '@testing-library/react';

import WordPressContent from '@/components/helpers/WordPressContent';

jest.mock('@/constant/env', () => ({
  cmsApiUrl: 'https://cms.example.org/',
  siteUrl: 'https://project-sentiment.org',
}));

describe('WordPressContent', () => {
  it('renders paragraphs with inline formatting', () => {
    render(<WordPressContent html='<p>Hello <strong>world</strong></p>' />);

    expect(screen.getByText('world').tagName).toBe('STRONG');
    expect(screen.getByText(/Hello/).tagName).toBe('P');
  });

  it('demotes h1 and keeps the level of other headings', () => {
    render(<WordPressContent html='<h1>One</h1><h3>Three</h3>' />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'One' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Three' }),
    ).toBeInTheDocument();
  });

  it('renders ordered and unordered lists', () => {
    const { container } = render(
      <WordPressContent html='<ul><li>a</li></ul><ol><li>b</li></ol>' />,
    );

    expect(container.querySelector('ul')).toHaveClass('list-disc');
    expect(container.querySelector('ol')).toHaveClass('list-decimal');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('opens external links in a new tab', () => {
    render(
      <WordPressContent html='<p><a href="https://chi2025.acm.org">CHI</a></p>' />,
    );

    const link = screen.getByRole('link', { name: 'CHI (opens in a new tab)' });
    expect(link).toHaveAttribute('href', 'https://chi2025.acm.org');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('opens mail and phone links in place', () => {
    render(
      <WordPressContent html='<p><a href="mailto:team@example.org">Mail</a> <a href="tel:+49123">Call</a></p>' />,
    );

    for (const name of ['Mail', 'Call']) {
      const link = screen.getByRole('link', { name });
      expect(link).not.toHaveAttribute('target');
      expect(link).toHaveClass('underline');
    }
  });

  it('turns absolute links to this site into internal links', () => {
    render(
      <WordPressContent html='<p><a href="https://project-sentiment.org/articles/a">A</a> <a href="/team">Team</a></p>' />,
    );

    expect(screen.getByRole('link', { name: 'A' })).toHaveAttribute(
      'href',
      '/articles/a',
    );
    expect(screen.getByRole('link', { name: 'A' })).not.toHaveAttribute(
      'target',
    );
    expect(screen.getByRole('link', { name: 'Team' })).toHaveAttribute(
      'href',
      '/team',
    );
  });

  it('treats protocol-relative and look-alike hosts as external', () => {
    render(
      <WordPressContent html='<p><a href="//example.com/x">Relative</a> <a href="https://project-sentiment.org.example.com/x">Lookalike</a></p>' />,
    );

    expect(
      screen.getByRole('link', { name: 'Relative (opens in a new tab)' }),
    ).toHaveAttribute('href', '//example.com/x');
    expect(
      screen.getByRole('link', { name: 'Lookalike (opens in a new tab)' }),
    ).toHaveAttribute('href', 'https://project-sentiment.org.example.com/x');
  });

  it('keeps images from other hosts native', () => {
    render(
      <WordPressContent html='<img src="https://images.example.com/a.jpg" alt="External" width="800" height="600">' />,
    );

    expect(screen.getByAltText('External')).toHaveAttribute(
      'src',
      'https://images.example.com/a.jpg',
    );
  });

  it('renders sized images through next/image and keeps unsized ones native', () => {
    render(
      <WordPressContent html='<figure><img src="https://cms.example.org/wp-content/uploads/a.jpg" alt="Sized" width="800" height="600"><figcaption>Caption</figcaption></figure><img src="https://cms.example.org/b.svg" alt="Unsized">' />,
    );

    expect(screen.getByAltText('Sized').getAttribute('src')).toContain(
      '/_next/image',
    );
    expect(screen.getByAltText('Unsized')).toHaveAttribute(
      'src',
      'https://cms.example.org/b.svg',
    );
    expect(screen.getByText('Caption')).toHaveClass('text-tertiary');
  });

  it('renders nothing for empty content', () => {
    const { container } = render(<WordPressContent html='' />);

    expect(container).toBeEmptyDOMElement();
  });
});
