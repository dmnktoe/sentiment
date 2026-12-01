import { NextResponse } from 'next/server';

import { verifyAltcha } from '@/lib/altcha';
import { ListmonkError, subscribe } from '@/lib/listmonk';
import { newsletterSubscribeSchema } from '@/lib/newsletter-schema';
import { clientIp, createRateLimiter } from '@/lib/rate-limit';

import { listmonkListId } from '@/constant/env';

const SUCCESS_MESSAGE =
  'Thank you! Please check your inbox and confirm your subscription.';

const attemptsPerIp = createRateLimiter({ limit: 10, windowMs: 15 * 60_000 });
const subscriptionsPerEmail = createRateLimiter({
  limit: 1,
  windowMs: 10 * 60_000,
});

function parseListId(raw: string | undefined): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  if (!attemptsPerIp(clientIp(request.headers))) {
    return error('Too many requests. Please try again later.', 429);
  }

  const listId = parseListId(listmonkListId);
  if (!listId) {
    return error('Missing newsletter configuration', 500);
  }

  const body: unknown = await request.json().catch(() => undefined);
  if (body === undefined) {
    return error('Invalid JSON', 400);
  }

  const validation = newsletterSubscribeSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      { error: 'Invalid input data', details: validation.error.issues },
      { status: 400 },
    );
  }

  const { email, altcha } = validation.data;

  if (!(await verifyAltcha(altcha))) {
    return error('Bot verification failed', 400);
  }

  if (subscriptionsPerEmail(email)) {
    try {
      await subscribe(email, listId);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(
        'Newsletter subscription failed:',
        err instanceof ListmonkError ? err.message : err,
      );
      return error('An internal error occurred', 500);
    }
  }

  return NextResponse.json({ message: SUCCESS_MESSAGE });
}
