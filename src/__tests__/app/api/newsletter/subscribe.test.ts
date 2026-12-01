/**
 * @jest-environment node
 */
import { verifyAltcha } from '@/lib/altcha';
import { ListmonkError, subscribe } from '@/lib/listmonk';
import { newsletterSubscribeSchema } from '@/lib/newsletter-schema';

import { POST } from '@/app/api/newsletter/subscribe/route';

const mockEnv = { listId: '1' as string | undefined };

jest.mock('@/constant/env', () => ({
  get listmonkListId() {
    return mockEnv.listId;
  },
}));

jest.mock('@/lib/altcha', () => ({ verifyAltcha: jest.fn() }));

jest.mock('@/lib/listmonk', () => ({
  ...jest.requireActual('@/lib/listmonk'),
  subscribe: jest.fn(),
}));

const verifyAltchaMock = jest.mocked(verifyAltcha);
const subscribeMock = jest.mocked(subscribe);

// Valid ALTCHA payload: Base64-encoded JSON with {challenge, solution}
// Schema requires min(100) chars + valid Base64-JSON structure.
const VALID_ALTCHA_PAYLOAD = btoa(
  JSON.stringify({
    challenge: {
      algorithm: 'PBKDF2/SHA-256',
      challenge: 'c',
      salt: 's',
      signature: 'sig',
      cost: 5000,
      counter: 7000,
      expiresAt: Math.floor(Date.now() / 1000) + 300,
    },
    solution: {
      counter: 7000,
    },
  }),
).padEnd(100, 'x');

describe('Newsletter Subscribe Validation', () => {
  describe('Input Schema Validation', () => {
    it('should validate correct email format', () => {
      const validData = {
        email: 'test@example.com',
        altcha: VALID_ALTCHA_PAYLOAD,
        privacy: true,
      };

      const result = newsletterSubscribeSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject invalid email format', () => {
      const invalidEmails = [
        'invalid',
        '@example.com',
        'test@',
        'test@.com',
        'test@domain',
      ];

      invalidEmails.forEach((email) => {
        const data = {
          email,
          altcha: VALID_ALTCHA_PAYLOAD,
          privacy: true,
        };

        const result = newsletterSubscribeSchema.safeParse(data);
        expect(result.success).toBe(false);
      });
    });

    it('should require privacy consent', () => {
      const data = {
        email: 'test@example.com',
        altcha: VALID_ALTCHA_PAYLOAD,
        privacy: false,
      };

      const result = newsletterSubscribeSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should require ALTCHA payload', () => {
      const data = {
        email: 'test@example.com',
        privacy: true,
        // Missing altcha
      };

      const result = newsletterSubscribeSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject missing email', () => {
      const data = {
        altcha: VALID_ALTCHA_PAYLOAD,
        privacy: true,
        // Missing email
      };

      const result = newsletterSubscribeSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject short ALTCHA payload', () => {
      const data = {
        email: 'test@example.com',
        altcha: '', // Empty altcha should fail
        privacy: true,
      };

      const result = newsletterSubscribeSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe('Email Validation Specifics', () => {
    it('should accept valid email formats', () => {
      const validEmails = [
        'simple@example.com',
        'user+tag@example.co.uk',
        'first.last@company.org',
        'test123@test.com',
      ];

      validEmails.forEach((email) => {
        const data = {
          email,
          altcha: VALID_ALTCHA_PAYLOAD,
          privacy: true,
        };

        const result = newsletterSubscribeSchema.safeParse(data);
        expect(result.success).toBe(true);
      });
    });

    it('should reject emails with invalid characters', () => {
      const invalidEmails = [
        'user@domain@com', // Multiple @
        'user name@example.com', // Space
        'user@.com', // Missing domain
        '@example.com', // Missing local part
      ];

      invalidEmails.forEach((email) => {
        const data = {
          email,
          altcha: VALID_ALTCHA_PAYLOAD,
          privacy: true,
        };

        const result = newsletterSubscribeSchema.safeParse(data);
        expect(result.success).toBe(false);
      });
    });
  });

  describe('Privacy Compliance', () => {
    it('should require explicit privacy consent (true, not just truthy)', () => {
      const falseValues = [false, 0, '', null, undefined];

      falseValues.forEach((value) => {
        const data = {
          email: 'test@example.com',
          altcha: VALID_ALTCHA_PAYLOAD,
          privacy: value,
        };

        const result = newsletterSubscribeSchema.safeParse(data);
        expect(result.success).toBe(false);
      });
    });

    it('should accept only true boolean for privacy', () => {
      const data = {
        email: 'test@example.com',
        altcha: VALID_ALTCHA_PAYLOAD,
        privacy: true,
      };

      const result = newsletterSubscribeSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('ALTCHA Payload Validation', () => {
    it('should require ALTCHA payload to be non-empty', () => {
      const emptyPayloads = ['', null, undefined];

      emptyPayloads.forEach((altcha) => {
        const data = {
          email: 'test@example.com',
          altcha,
          privacy: true,
        };

        const result = newsletterSubscribeSchema.safeParse(data);
        expect(result.success).toBe(false);
      });
    });

    it('should accept valid ALTCHA payload structure', () => {
      const data = {
        email: 'test@example.com',
        altcha: VALID_ALTCHA_PAYLOAD,
        privacy: true,
      };

      const result = newsletterSubscribeSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should reject payloads shorter than 100 characters', () => {
      const data = {
        email: 'test@example.com',
        altcha: 'a', // Too short
        privacy: true,
      };

      const result = newsletterSubscribeSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject payloads that are not valid Base64-JSON', () => {
      const data = {
        email: 'test@example.com',
        altcha: 'x'.repeat(100), // 100 chars but not valid Base64-JSON
        privacy: true,
      };

      const result = newsletterSubscribeSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe('Security - Input Sanitization', () => {
    it('should handle emails with special characters safely', () => {
      const specialEmails = [
        'user+tag@example.com', // Plus sign (valid in RFC)
        'user.name@example.com', // Dot (valid)
      ];

      specialEmails.forEach((email) => {
        const data = {
          email,
          altcha: VALID_ALTCHA_PAYLOAD,
          privacy: true,
        };

        const result = newsletterSubscribeSchema.safeParse(data);
        expect(result.success).toBe(true);
      });
    });

    it('should reject injection attempts in email', () => {
      const injectionAttempts = [
        'test@example.com\n<script>',
        'test@example.com";DROP TABLE',
        'test@example.com" onload="alert()',
      ];

      injectionAttempts.forEach((email) => {
        const data = {
          email,
          altcha: VALID_ALTCHA_PAYLOAD,
          privacy: true,
        };

        const result = newsletterSubscribeSchema.safeParse(data);
        expect(result.success).toBe(false);
      });
    });
  });

  describe('Error Messages', () => {
    it('should provide validation error details', () => {
      const data = {
        email: 'invalid',
        altcha: 'short',
        privacy: false,
      };

      const result = newsletterSubscribeSchema.safeParse(data);
      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues.length).toBeGreaterThan(0);
      }
    });
  });
});

// ---------------------------------------------------------------------------
// POST route — ALTCHA bot protection
// ---------------------------------------------------------------------------

describe('POST /api/newsletter/subscribe', () => {
  let requestCount = 0;

  function makeRequest(
    body: unknown,
    {
      ip = `10.0.0.${++requestCount}`,
      forwardedFor = ip,
    }: { ip?: string; forwardedFor?: string } = {},
  ) {
    return new Request('http://localhost/api/newsletter/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': forwardedFor,
      },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
  }

  function validBody(email = `user${++requestCount}@example.com`) {
    return { email, altcha: VALID_ALTCHA_PAYLOAD, privacy: true };
  }

  const consoleError = jest.fn();

  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(consoleError);
    mockEnv.listId = '1';
    verifyAltchaMock.mockReset().mockResolvedValue(true);
    subscribeMock.mockReset().mockResolvedValue('created');
    consoleError.mockReset();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('subscribes a verified, normalised email to the configured list', async () => {
    const response = await POST(
      makeRequest({ ...validBody(), email: '  New.User@Example.COM ' }),
    );

    expect(response.status).toBe(200);
    expect(subscribeMock).toHaveBeenCalledWith('new.user@example.com', 1);
  });

  it.each([
    'created',
    'resubscribed',
    'already-confirmed',
    'blocklisted',
  ] as const)(
    'returns the same response when the outcome is %s',
    async (outcome) => {
      subscribeMock.mockResolvedValue(outcome);

      const response = await POST(makeRequest(validBody()));

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({
        message:
          'Thank you! Please check your inbox and confirm your subscription.',
      });
    },
  );

  it('rejects failed bot verification without contacting listmonk', async () => {
    verifyAltchaMock.mockResolvedValue(false);

    const response = await POST(makeRequest(validBody()));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'Bot verification failed' });
    expect(subscribeMock).not.toHaveBeenCalled();
  });

  it('validates input before verifying the bot challenge', async () => {
    const response = await POST(
      makeRequest({ ...validBody(), privacy: false }),
    );

    expect(response.status).toBe(400);
    expect(verifyAltchaMock).not.toHaveBeenCalled();
  });

  it('returns 400 for malformed JSON', async () => {
    const response = await POST(makeRequest('{'));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'Invalid JSON' });
  });

  it('returns 500 without a valid list id', async () => {
    mockEnv.listId = 'abc';

    const response = await POST(makeRequest(validBody()));

    expect(response.status).toBe(500);
  });

  it('returns 500 and logs no address when listmonk fails', async () => {
    subscribeMock.mockRejectedValue(
      new ListmonkError('Listmonk request failed: 503', 503, {
        message: 'down',
      }),
    );
    const body = validBody();

    const response = await POST(makeRequest(body));

    expect(response.status).toBe(500);
    expect(consoleError).toHaveBeenCalled();
    expect(JSON.stringify(consoleError.mock.calls)).not.toContain(body.email);
  });

  it('only contacts listmonk once per address within the throttle window', async () => {
    const body = validBody();

    const first = await POST(makeRequest(body));
    const second = await POST(makeRequest(body));

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(subscribeMock).toHaveBeenCalledTimes(1);
  });

  it('limits attempts per client IP, counting invalid requests', async () => {
    const ip = '203.0.113.7';
    for (let attempt = 0; attempt < 10; attempt++) {
      expect((await POST(makeRequest({}, { ip }))).status).toBe(400);
    }

    expect((await POST(makeRequest(validBody(), { ip }))).status).toBe(429);
  });

  it('keys the limit on the proxy-appended address, not a spoofed one', async () => {
    const ip = '198.51.100.9';
    for (let attempt = 0; attempt < 10; attempt++) {
      await POST(
        makeRequest({}, { forwardedFor: `192.0.2.${attempt}, ${ip}` }),
      );
    }

    const response = await POST(
      makeRequest(validBody(), { forwardedFor: `192.0.2.99, ${ip}` }),
    );
    expect(response.status).toBe(429);
  });
});
