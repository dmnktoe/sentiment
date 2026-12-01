/**
 * @jest-environment node
 */
import { createAltchaChallenge } from '@/lib/altcha';

import { GET } from '@/app/api/newsletter/challenge/route';

jest.mock('@/lib/altcha', () => ({ createAltchaChallenge: jest.fn() }));

const createAltchaChallengeMock = jest.mocked(createAltchaChallenge);

describe('GET /api/newsletter/challenge', () => {
  it('returns an uncached challenge', async () => {
    createAltchaChallengeMock.mockResolvedValue({
      parameters: { nonce: 'n' },
      signature: 's',
    } as never);

    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({
      parameters: { nonce: 'n' },
      signature: 's',
    });
  });

  it('reports a missing secret as a configuration error', async () => {
    createAltchaChallengeMock.mockResolvedValue(null);

    const response = await GET();

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: 'Server configuration error',
    });
  });

  it('hides internal errors', async () => {
    createAltchaChallengeMock.mockRejectedValue(new Error('boom'));

    const response = await GET();

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: 'Failed to generate challenge',
    });
  });
});
