import { createHmac, timingSafeEqual } from 'node:crypto';

const MAX_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

export type PreviewAccess = 'valid' | 'expired' | 'invalid';

export interface PreviewParams {
  id: string;
  expires?: string;
  signature?: string;
}

function previewKey(secret: string): Buffer {
  return createHmac('sha256', secret).update('sentiment-preview').digest();
}

export function signPreview(
  id: string,
  expires: string,
  secret: string,
): string {
  return createHmac('sha256', previewKey(secret))
    .update(`${id}.${expires}`)
    .digest('hex');
}

export function checkPreviewAccess(
  { id, expires = '', signature = '' }: PreviewParams,
  secret: string | undefined,
  now = Date.now(),
): PreviewAccess {
  if (
    !secret ||
    !/^\d+$/.test(id) ||
    !/^\d+$/.test(expires) ||
    !/^[a-f0-9]{64}$/.test(signature)
  ) {
    return 'invalid';
  }

  const expected = Buffer.from(signPreview(id, expires, secret), 'hex');
  if (!timingSafeEqual(expected, Buffer.from(signature, 'hex'))) {
    return 'invalid';
  }

  const expiresAt = Number(expires) * 1000;
  if (expiresAt > now + MAX_LIFETIME_MS) return 'invalid';
  return expiresAt < now ? 'expired' : 'valid';
}
