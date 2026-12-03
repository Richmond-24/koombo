import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl } from '../../../../../lib/auth-config';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const credential = String(body?.credential || body?.googleIdToken || body?.idToken || '');
    if (!credential) return NextResponse.json({ error: 'Google credential is required.' }, { status: 400 });

    const response = await fetch(`${getApiBaseUrl()}/api/sellers/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ credential }),
    });
    const data = await response.json().catch(() => null);
    return NextResponse.json(data || { error: 'Seller service returned an invalid response.' }, { status: response.status });
  } catch (error) {
    console.error('[seller-google-auth]', error);
    const message = error instanceof Error && error.name === 'TimeoutError'
      ? 'The seller service took too long to respond. Please try again.'
      : 'Could not complete Google sign-in. Please try again.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
