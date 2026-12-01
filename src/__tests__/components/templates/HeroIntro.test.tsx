import { render, screen } from '@testing-library/react';

import HeroIntro from '@/components/templates/HeroIntro';

import { homepage } from '../../fixtures/wordpress';

describe('HeroIntro', () => {
  it('renders the claim', () => {
    render(<HeroIntro content={homepage} />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Creating Safe & Supportive Spaces for Intimate Communication with Human-Chatbot Interactions',
    );
  });

  it('renders the hero content from the CMS', () => {
    render(<HeroIntro content={homepage} />);

    expect(
      screen.getByText('SENTIMENT explores privacy and intimacy.'),
    ).toBeInTheDocument();
  });

  it('links to the about page', () => {
    render(<HeroIntro content={homepage} />);

    expect(screen.getByRole('link', { name: /more/i })).toHaveAttribute(
      'href',
      '/about',
    );
  });

  it('renders the hero image with its alt text', () => {
    render(<HeroIntro content={homepage} />);

    const image = screen.getByAltText('Hero');
    expect(image).toHaveAttribute('width', '1600');
    expect(image).toHaveAttribute('height', '900');
  });

  it('falls back to a descriptive alt text', () => {
    render(
      <HeroIntro
        content={{
          ...homepage,
          heroImage: { ...homepage.heroImage!, alt: '' },
        }}
      />,
    );

    expect(
      screen.getByAltText(/delicate intersection of privacy and intimacy/),
    ).toBeInTheDocument();
  });

  it('renders without a hero image', () => {
    render(<HeroIntro content={{ ...homepage, heroImage: null }} />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('links all four partners in a new tab', () => {
    render(<HeroIntro content={homepage} />);

    const partners = [
      'https://www.bmbf.de/',
      'https://www.ruhr-uni-bochum.de/',
      'https://www.uni-due.de/',
      'https://www.uni-kassel.de/',
    ];
    for (const href of partners) {
      const link = screen
        .getAllByRole('link')
        .find((element) => element.getAttribute('href') === href);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });
});
