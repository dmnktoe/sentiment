import { clientIp, createRateLimiter } from '@/lib/rate-limit';

describe('createRateLimiter', () => {
  it('allows up to the limit per key within the window', () => {
    const consume = createRateLimiter({ limit: 2, windowMs: 1000 });

    expect(consume('a', 0)).toBe(true);
    expect(consume('a', 10)).toBe(true);
    expect(consume('a', 20)).toBe(false);
    expect(consume('b', 20)).toBe(true);
  });

  it('starts a new window once the previous one expired', () => {
    const consume = createRateLimiter({ limit: 1, windowMs: 1000 });

    expect(consume('a', 0)).toBe(true);
    expect(consume('a', 999)).toBe(false);
    expect(consume('a', 1000)).toBe(true);
  });
});

describe('clientIp', () => {
  const headers = (init: Record<string, string>) => new Headers(init);

  it('uses the last X-Forwarded-For entry, which the proxy appended', () => {
    expect(
      clientIp(headers({ 'x-forwarded-for': '1.1.1.1, 2.2.2.2 , 3.3.3.3' })),
    ).toBe('3.3.3.3');
  });

  it('falls back to X-Real-IP and then to a shared bucket', () => {
    expect(clientIp(headers({ 'x-real-ip': '4.4.4.4' }))).toBe('4.4.4.4');
    expect(clientIp(headers({}))).toBe('unknown');
  });
});
