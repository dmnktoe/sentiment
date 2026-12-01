import { htmlToText } from '@/lib/html';

describe('htmlToText', () => {
  it('strips tags and decodes entities', () => {
    expect(htmlToText('<p>Rock &amp; Roll&#8217;s <em>best</em></p>')).toBe(
      'Rock & Roll’s best',
    );
  });

  it('keeps words of adjacent block elements apart', () => {
    expect(
      htmlToText('<p>First</p><p>Second</p><ul><li>a</li><li>b</li></ul>'),
    ).toBe('First Second a b');
  });

  it('does not add spaces around inline elements', () => {
    expect(htmlToText('<p>Hello <strong>world</strong>!</p>')).toBe(
      'Hello world!',
    );
  });

  it('collapses whitespace', () => {
    expect(htmlToText('  <p>a\n\n  b</p>\n')).toBe('a b');
  });

  it('returns an empty string for empty input', () => {
    expect(htmlToText('')).toBe('');
  });
});
