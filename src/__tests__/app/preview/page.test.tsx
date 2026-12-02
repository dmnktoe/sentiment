import { render, screen } from '@testing-library/react';

import { checkPreviewAccess } from '@/lib/preview';
import { getArticlePreview } from '@/lib/wordpress';

import PreviewPage, { metadata } from '@/app/preview/[id]/page';

import { article } from '../../fixtures/wordpress';

jest.mock('@/constant/env', () => ({ cmsRevalidateSecret: 'shared-secret' }));
jest.mock('@/lib/preview', () => ({ checkPreviewAccess: jest.fn() }));
jest.mock('@/lib/wordpress', () => ({ getArticlePreview: jest.fn() }));
jest.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

const checkPreviewAccessMock = jest.mocked(checkPreviewAccess);
const getArticlePreviewMock = jest.mocked(getArticlePreview);

function renderPage(query: Record<string, string> = {}) {
  return PreviewPage({
    params: Promise.resolve({ id: '22' }),
    searchParams: Promise.resolve({ expires: '1', signature: 'sig', ...query }),
  });
}

beforeEach(() => {
  checkPreviewAccessMock.mockReset();
  getArticlePreviewMock.mockReset();
});

describe('PreviewPage', () => {
  it('is never indexed', () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it('renders the draft with a preview notice', async () => {
    checkPreviewAccessMock.mockReturnValue('valid');
    getArticlePreviewMock.mockResolvedValue(article);

    render(await renderPage());

    expect(checkPreviewAccessMock).toHaveBeenCalledWith(
      { id: '22', expires: '1', signature: 'sig' },
      'shared-secret',
    );
    expect(getArticlePreviewMock).toHaveBeenCalledWith(22);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      article.title,
    );
    expect(screen.getByRole('status')).toHaveTextContent('not published yet');
  });

  it.each([
    ['expired', 'This preview link has expired.'],
    ['invalid', 'This preview link is invalid.'],
  ] as const)(
    'explains %s links without loading the draft',
    async (access, text) => {
      checkPreviewAccessMock.mockReturnValue(access);

      render(await renderPage());

      expect(screen.getByText(new RegExp(text))).toBeInTheDocument();
      expect(getArticlePreviewMock).not.toHaveBeenCalled();
    },
  );

  it('returns 404 for unknown posts', async () => {
    checkPreviewAccessMock.mockReturnValue('valid');
    getArticlePreviewMock.mockResolvedValue(null);

    await expect(renderPage()).rejects.toThrow('NEXT_NOT_FOUND');
  });
});
