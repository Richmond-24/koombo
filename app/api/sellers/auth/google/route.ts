import { randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl } from '../../../../../lib/auth-config';

export const runtime = 'nodejs';

type GoogleClaims = {
  aud?: string;
  iss?: string;
  exp?: string;
  email?: string;
  email_verified?: boolean | string;
  sub?: string;
  name?: string;
};

/**
 * Verify the Google credential from the Next server, then create the seller
 * through the regular seller registration endpoint. The seller's Google ID
 * is linked on first Google sign-in by the seller-auth backend. This also
 * avoids depending on that backend's own outbound connection to tokeninfo.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const credential = String(body?.credential || '');
    const clientId = String(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || '').trim();
    if (!clientId) return NextResponse.json({ error: 'Google sign-up is not configured.' }, { status: 503 });
    if (!credential) return NextResponse.json({ error: 'Google credential is required.' }, { status: 400 });

    const verifyResponse = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });
    if (!verifyResponse.ok) return NextResponse.json({ error: 'Google could not verify this account. Please try again.' }, { status: 401 });
    const claims = await verifyResponse.json() as GoogleClaims;
    const expiresAt = Number(claims.exp || 0);
    const emailVerified = claims.email_verified === true || String(claims.email_verified).toLowerCase() === 'true';
    const validIssuer = !claims.iss || ['accounts.google.com', 'https://accounts.google.com'].includes(claims.iss);
    if (
      claims.aud !== clientId || !validIssuer || expiresAt <= Math.floor(Date.now() / 1000) ||
      !emailVerified || !claims.email || !claims.sub
    ) {
      return NextResponse.json({ error: 'Google returned an invalid or unverified account. Check the Google OAuth client configuration and try again.' }, { status: 401 });
    }

    const email = claims.email.trim().toLowerCase();

    const apiBase = getApiBaseUrl();
    const registration = await fetch(`${apiBase}/api/sellers/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        fullName: String(body?.fullName || claims.name || '').trim(),
        businessName: String(body?.businessName || '').trim(),
        phone: String(body?.phone || '').trim(),
        email,
        // The backend requires a password for local registration. This random
        // value is never returned or persisted in the browser; Google remains
        // the account's usable sign-in method.
        password: randomBytes(48).toString('base64url'),
        location: String(body?.location || '').trim(),
        categories: Array.isArray(body?.categories) ? body.categories : [],
        sellerType: body?.sellerType || 'vendor',
        status: 'pending',
        telegramConnected: false,
        sendWelcomeEmail: true,
        referredByCode: body?.referredByCode,
        referralVisitorId: body?.referralVisitorId,
      }),
    });
    const result = await registration.json().catch(() => null);
    return NextResponse.json(result || { error: 'Seller service returned an invalid response.' }, { status: registration.status });
  } catch (error) {
    console.error('[seller-google-signup]', error);
    const message = error instanceof Error && error.name === 'TimeoutError'
      ? 'Google or the seller service took too long to respond. Please try again.'
      : 'Could not complete Google seller signup. Please try again.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
