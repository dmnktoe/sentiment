/**
 * @jest-environment node
 */
import { createChallenge, solveChallenge } from 'altcha-lib';
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2';
import { deriveHmacKeySecret } from 'altcha-lib/frameworks/shared';

import { createAltchaChallenge, verifyAltcha } from '@/lib/altcha';

const mockEnv = { secret: 'test-hmac-secret' as string | undefined };

jest.mock('@/constant/env', () => ({
  get altchaHmacSecret() {
    return mockEnv.secret;
  },
}));

async function solvedPayload(secret = 'test-hmac-secret') {
  const challenge = await createChallenge({
    algorithm: 'PBKDF2/SHA-256',
    cost: 1,
    counter: 5,
    deriveKey,
    hmacSignatureSecret: secret,
    hmacKeySignatureSecret: await deriveHmacKeySecret(secret),
    expiresAt: new Date(Date.now() + 60_000),
  });
  const solution = await solveChallenge({ challenge, deriveKey });
  return btoa(JSON.stringify({ challenge, solution }));
}

beforeEach(() => {
  mockEnv.secret = 'test-hmac-secret';
});

describe('verifyAltcha', () => {
  it('accepts a valid solution exactly once', async () => {
    const payload = await solvedPayload();

    await expect(verifyAltcha(payload)).resolves.toBe(true);
    await expect(verifyAltcha(payload)).resolves.toBe(false);
  });

  it('rejects challenges signed with another secret', async () => {
    await expect(
      verifyAltcha(await solvedPayload('other-secret')),
    ).resolves.toBe(false);
  });

  it('rejects malformed payloads', async () => {
    await expect(verifyAltcha('not-base64-json')).resolves.toBe(false);
  });

  it('rejects everything without a configured secret', async () => {
    const payload = await solvedPayload();
    mockEnv.secret = undefined;

    await expect(verifyAltcha(payload)).resolves.toBe(false);
  });
});

describe('createAltchaChallenge', () => {
  it('creates a signed, expiring PBKDF2 challenge', async () => {
    const challenge = await createAltchaChallenge();

    expect(challenge?.parameters.algorithm).toBe('PBKDF2/SHA-256');
    expect(challenge?.signature).toEqual(expect.any(String));
    expect(challenge?.parameters.expiresAt).toBeGreaterThan(Date.now() / 1000);
  });

  it('returns null without a configured secret', async () => {
    mockEnv.secret = undefined;

    await expect(createAltchaChallenge()).resolves.toBeNull();
  });
});
