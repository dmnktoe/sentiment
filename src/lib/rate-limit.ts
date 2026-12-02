interface Window {
  count: number;
  resetAt: number;
}

export type RateLimiter = (key: string, now?: number) => boolean;

export function createRateLimiter({
  limit,
  windowMs,
}: {
  limit: number;
  windowMs: number;
}): RateLimiter {
  const windows = new Map<string, Window>();

  return (key, now = Date.now()) => {
    windows.forEach((window, windowKey) => {
      if (window.resetAt <= now) windows.delete(windowKey);
    });

    const current = windows.get(key);
    if (!current) {
      windows.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (current.count >= limit) return false;

    current.count += 1;
    return true;
  };
}

export function clientIp(headers: Headers): string {
  const forwarded = headers
    .get('x-forwarded-for')
    ?.split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);

  return forwarded?.at(-1) || headers.get('x-real-ip')?.trim() || 'unknown';
}
