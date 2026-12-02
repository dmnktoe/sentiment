import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { FadeInImage } from '@/components/ui/FadeInImage';

describe('FadeInImage', () => {
  it('shows a placeholder until the image has loaded', async () => {
    const { container } = render(
      <FadeInImage
        src='https://cms.example.org/wp-content/uploads/a.jpg'
        alt='Featured'
        width={800}
        height={600}
        wrapperClassName='h-[300px]'
      />,
    );

    const wrapper = container.firstElementChild;
    const image = screen.getByAltText('Featured');
    expect(wrapper).toHaveClass('bg-primary/10', 'h-[300px]');
    expect(wrapper?.className).toContain('animate-pulse');
    expect(image).toHaveClass('opacity-0');

    fireEvent.load(image);

    await waitFor(() => expect(image).toHaveClass('opacity-100'));
    expect(image).not.toHaveClass('opacity-0');
    expect(wrapper?.className).not.toContain('animate-pulse');
  });
});
