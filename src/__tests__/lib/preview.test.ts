/**
 * @jest-environment node
 */
import { checkPreviewAccess, signPreview } from '@/lib/preview';

const SECRET = 'local-revalidate-secret-0123456789abcdef';
const NOW = 1_799_990_000_000;

describe('signPreview', () => {
  it('matches the signature the WordPress plugin computes', () => {
    expect(signPreview('42', '1800000000', SECRET)).toBe(
      '18115a43ee90c345f584fdedefbfa72f106ab4afc196461590aca34890f888dc',
    );
  });
});

describe('checkPreviewAccess', () => {
  const params = (overrides = {}) => ({
    id: '42',
    expires: '1800000000',
    signature: signPreview('42', '1800000000', SECRET),
    ...overrides,
  });

  it('accepts a valid, unexpired signature', () => {
    expect(checkPreviewAccess(params(), SECRET, NOW)).toBe('valid');
  });

  it('reports expired links', () => {
    expect(checkPreviewAccess(params(), SECRET, 1_800_000_001_000)).toBe(
      'expired',
    );
  });

  it.each([
    ['another post', { id: '43' }],
    ['a changed expiry', { expires: '1800000001' }],
    ['a malformed signature', { signature: 'abc' }],
    ['a missing signature', { signature: undefined }],
    ['a non-numeric id', { id: '42abc' }],
  ])('rejects %s', (_label, overrides) => {
    expect(checkPreviewAccess(params(overrides), SECRET, NOW)).toBe('invalid');
  });

  it('rejects links signed with another secret', () => {
    expect(checkPreviewAccess(params(), 'other-secret', NOW)).toBe('invalid');
  });

  it('rejects links that are valid for longer than a week', () => {
    const expires = String(NOW / 1000 + 8 * 24 * 3600);
    expect(
      checkPreviewAccess(
        { id: '42', expires, signature: signPreview('42', expires, SECRET) },
        SECRET,
        NOW,
      ),
    ).toBe('invalid');
  });

  it('rejects everything without a configured secret', () => {
    expect(checkPreviewAccess(params(), undefined, NOW)).toBe('invalid');
  });
});
