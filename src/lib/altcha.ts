import {
  CappedMap,
  type Challenge,
  createChallenge,
  randomInt,
} from 'altcha-lib';
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2';
import { deriveHmacKeySecret, verify } from 'altcha-lib/frameworks/shared';

import { altchaHmacSecret } from '@/constant/env';

const CHALLENGE_TTL_MS = 5 * 60 * 1000;
const MAX_TRACKED_CHALLENGES = 50_000;

const usedChallenges = new CappedMap<string, boolean>({
  maxSize: MAX_TRACKED_CHALLENGES,
});
const keySecrets = new Map<string, Promise<string>>();

function keySecretFor(secret: string): Promise<string> {
  let keySecret = keySecrets.get(secret);
  if (!keySecret) {
    keySecret = deriveHmacKeySecret(secret);
    keySecrets.set(secret, keySecret);
  }
  return keySecret;
}

export async function createAltchaChallenge(): Promise<Challenge | null> {
  if (!altchaHmacSecret) return null;

  return createChallenge({
    algorithm: 'PBKDF2/SHA-256',
    cost: 5_000,
    counter: randomInt(5_000, 10_000),
    deriveKey,
    hmacSignatureSecret: altchaHmacSecret,
    hmacKeySignatureSecret: await keySecretFor(altchaHmacSecret),
    expiresAt: new Date(Date.now() + CHALLENGE_TTL_MS),
  });
}

export async function verifyAltcha(payload: string): Promise<boolean> {
  if (!altchaHmacSecret) return false;

  const { error } = await verify(
    payload,
    deriveKey,
    altchaHmacSecret,
    await keySecretFor(altchaHmacSecret),
    usedChallenges,
  );
  return error === null;
}
