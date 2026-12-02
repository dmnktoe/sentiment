import { revalidateTag } from 'next/cache';
import { createHash, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';

import { CACHE_SCOPES, cacheTag } from '@/lib/wordpress/client';

import { cmsRevalidateSecret } from '@/constant/env';

const payloadSchema = z.object({
  scopes: z.array(z.enum(CACHE_SCOPES)).min(1),
});

function digest(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}

function isAuthorized(header: string | null, secret: string): boolean {
  const token = header?.match(/^Bearer (.+)$/)?.[1];
  return token !== undefined && timingSafeEqual(digest(token), digest(secret));
}

export async function POST(request: Request) {
  if (!cmsRevalidateSecret) {
    return Response.json(
      { error: 'Revalidation is not configured' },
      { status: 503 },
    );
  }

  if (
    !isAuthorized(request.headers.get('authorization'), cmsRevalidateSecret)
  ) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = payloadSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!payload.success) {
    return Response.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const scopes = Array.from(new Set(payload.data.scopes));
  for (const scope of scopes) {
    revalidateTag(cacheTag(scope), { expire: 0 });
  }

  return Response.json({ revalidated: scopes });
}
