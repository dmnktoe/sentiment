import { NextResponse } from 'next/server';

import { createAltchaChallenge } from '@/lib/altcha';

const NO_STORE = { 'Cache-Control': 'no-store' };

export async function GET() {
  try {
    const challenge = await createAltchaChallenge();
    if (!challenge) {
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500, headers: NO_STORE },
      );
    }
    return NextResponse.json(challenge, { headers: NO_STORE });
  } catch {
    return NextResponse.json(
      { error: 'Failed to generate challenge' },
      { status: 500, headers: NO_STORE },
    );
  }
}
