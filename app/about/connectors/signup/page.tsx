
'use client';

import { FormEvent, Suspense, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import GoogleButton from '../../../components/GoogleButton';
import SiteHeader from '../../../components/SiteHeader';
import KoomboFooter from '../../../components/Footer';
import { getApiBaseUrl } from '../../../../lib/auth-config';

/* Photo from /public. Swap for any image you like. */
const SIGNUP_IMAGE = '/connect.jpg';

type AuthResponse = {
  token?: string;
  id?: string;
  connector?: { _id?: string };
  data?: { connector?: { _id?: string } };
  error?: string;
  message?: string;
};

export default function ConnectorSignUpPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-svh items-center justify-center bg-[#E8DEFF] px-4 py-12 text-[#2B1650]">
          <div className="text-sm font-semibold">Loading…</div>
        </main>
      }
    >
      <ConnectorSignUpForm />
    </Suspense>
  );
}

function ConnectorSignUpForm() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const submissionLock = useRef(false);

  const referredByCode = searchParams.get('ref') || searchParams.get('referredByCode') || '';
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  function finishSignIn(data: AuthResponse) {
    const connectorId = data.connector?._id || data.data?.connector?._id || data.id;
    if (!data.token || !connectorId) {
      throw new Error('Account created, but the server did not return a connector session.');
    }
    localStorage.setItem('connector_token', data.token);
    localStorage.setItem('connector_id', String(connectorId));
    window.location.replace(`/about/connectors/dashboard?connector=${encodeURIComponent(String(connectorId))}`);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionLock.current) return;
    submissionLock.current = true;
    setError('');

    if (password !== confirmPassword) {
      submissionLock.current = false;
      setError('Passwords do not match. Please re-enter them.');
      return;
    }

    setLoading(true);

    const form = new FormData(event.currentTarget);
    const fullName = String(form.get('fullName') || '').trim();
    const username = String(form.get('username') || '').trim();
    const email = String(form.get('email') || '').trim().toLowerCase();

    try {
      const response = await fetch(`${getApiBaseUrl()}/api/connectors/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          username: username || undefined,
          email,
          password,
          referredByCode: referredByCode || undefined,
        }),
      });
      const data: AuthResponse | null = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || data?.message || `Account creation failed (${response.status})`);
      if (!data) throw new Error('The server returned an invalid sign-up response.');
      finishSignIn(data);
    } catch (cause) {
      submissionLock.current = false;
      setError(cause instanceof Error ? cause.message : 'Unable to create your connector account. Please try again.');
      setLoading(false);
    }
  }

  async function handleGoogleCredential(idToken: string) {
    if (submissionLock.current || loading) return;
    submissionLock.current = true;
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${getApiBaseUrl()}/api/connectors/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ idToken }),
      });
      const data: AuthResponse | null = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || data?.message || `Google sign-up failed (${response.status})`);
      if (!data) throw new Error('The server returned an invalid Google sign-up response.');
      finishSignIn(data);
    } catch (cause) {
      submissionLock.current = false;
      setError(
        cause instanceof TypeError
          ? 'Could not reach the connector service. Check your connection and try again.'
          : cause instanceof Error
            ? cause.message
            : 'Google sign-up failed.'
      );
      setLoading(false);
    }
  }

  const input =
    'mt-1.5 w-full rounded-xl border border-[#CFC3EE] bg-white px-4 py-3.5 text-base font-normal text-[#20201F] outline-none transition focus:border-[#4C1D95] focus:ring-4 focus:ring-[#4C1D95]/15 disabled:opacity-60';

  return (
    <div
      className="min-h-svh overflow-x-hidden bg-[#E8DEFF] text-[#2B1650]"
      style={{ fontFamily: "'Lufga', 'DM Sans', 'Inter', system-ui, sans-serif" }}
    >
      <SiteHeader ctaLabel="Become a Vendor" demoHref="/watch-demo" />

      <main className="relative flex min-h-svh flex-col overflow-hidden pt-0 lg:block lg:pt-30">
        {/* PHOTO: full-bleed under the header on mobile, slanted right edge on desktop only */}
        <div className="relative h-80 w-full shrink-0 min-[400px]:h-96 sm:h-[28rem] lg:absolute lg:inset-y-0 lg:left-0 lg:h-auto lg:w-[58%] lg:[clip-path:polygon(0_0,100%_0,89%_100%,0_100%)]">
          <img
            src={SIGNUP_IMAGE}
            alt="A connector checking her referral earnings on her phone"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#170D29]/40 via-transparent to-transparent" />
        </div>

        {/* FORM PANEL */}
        <section className="relative z-10 flex flex-1 items-start px-4 pb-10 pt-6 min-[400px]:px-5 sm:px-10 sm:pt-10 lg:ml-[58%] lg:min-h-screen lg:items-center lg:px-12 lg:py-16 xl:px-16">
          <div className="mx-auto w-full max-w-md lg:mx-0">
            <a href="/connectors" className="text-sm font-extrabold tracking-tight text-[#4C1D95]">
              Koombo Connectors
            </a>

            <h1 className="mt-4 text-[1.75rem] font-black uppercase leading-[1.02] tracking-[-0.04em] text-[#3B1B73] min-[400px]:text-[2rem] sm:mt-5 sm:text-5xl">
              Create your connector account
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#3C3542] sm:mt-4 sm:text-[0.95rem] sm:leading-7">
              Start earning by referring vendors and products to Koombo.
            </p>

            {/* Google button: full width + centred on mobile, left on desktop */}
            <div className="mt-5 w-full sm:mt-7">
              <div
                className={[
                  'flex w-full min-w-0 justify-center lg:justify-start',
                  '[&>div]:w-full [&>div]:max-w-full [&>div]:justify-center lg:[&>div]:w-auto',
                  '[&_iframe]:max-w-full!',
                  loading ? 'pointer-events-none opacity-60' : '',
                ].join(' ')}
              >
                <GoogleButton onCredential={handleGoogleCredential} text="signup_with" disabled={loading} onError={setError} />
              </div>
            </div>

            <div className="my-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-[#6B5A8E] sm:my-6 sm:text-xs">
              <span className="h-px flex-1 bg-[#CFC3EE]" />
              <span className="shrink-0">or sign up with email</span>
              <span className="h-px flex-1 bg-[#CFC3EE]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4" noValidate={false}>
              <label className="block text-sm font-semibold text-[#2B1650]">
                Full name
                <input
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  required
                  disabled={loading}
                  className={input}
                />
              </label>

              <label className="block text-sm font-semibold text-[#2B1650]">
                Username (optional)
                <input
                  name="username"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  enterKeyHint="next"
                  disabled={loading}
                  className={input}
                />
              </label>

              <label className="block text-sm font-semibold text-[#2B1650]">
                Email address
                <input
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  enterKeyHint="next"
                  required
                  disabled={loading}
                  className={input}
                />
              </label>

              <label className="block text-sm font-semibold text-[#2B1650]">
                Password
                <input
                  name="password"
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="new-password"
                  enterKeyHint="next"
                  minLength={8}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className={input}
                />
              </label>

              {/* CONFIRM PASSWORD: directly after the password field */}
              <label className="block text-sm font-semibold text-[#2B1650]">
                Confirm password
                <input
                  name="confirmPassword"
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="new-password"
                  enterKeyHint="done"
                  minLength={8}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  aria-invalid={passwordsMismatch}
                  aria-describedby={passwordsMismatch ? 'confirm-password-error' : undefined}
                  className={`${input} ${
                    passwordsMismatch ? 'border-red-400! focus:border-red-500! focus:ring-red-500/15!' : ''
                  }`}
                />
                {passwordsMismatch && (
                  <span id="confirm-password-error" className="mt-1.5 block text-xs font-medium text-red-600">
                    Passwords do not match.
                  </span>
                )}
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 py-1 text-sm font-medium text-[#3C3542]">
                <input
                  type="checkbox"
                  checked={showPasswords}
                  onChange={(e) => setShowPasswords(e.target.checked)}
                  className="h-4 w-4 rounded border-[#CFC3EE] accent-[#4C1D95]"
                />
                Show passwords
              </label>

              {referredByCode && (
                <div className="wrap-break-word rounded-xl border border-[#C4B5FD] bg-white/70 px-3 py-2 text-xs font-medium text-[#4C1D95]">
                  Referral code detected: <span className="font-bold">{referredByCode}</span>
                </div>
              )}

              {error && (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-[#4C1D95] px-8 py-4 font-bold text-white shadow-lg shadow-[#4C1D95]/20 transition hover:bg-[#5B21B6] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#4C1D95]/30 disabled:cursor-wait disabled:opacity-60 sm:w-auto sm:py-3.5"
              >
                {loading ? 'Creating account…' : 'Create account'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#3C3542] sm:text-left">
              Already have an account?{' '}
              <a
                href="/about/connectors/signin"
                className="font-bold text-[#4C1D95] underline underline-offset-4 hover:text-[#5B21B6]"
              >
                Sign in
              </a>
            </p>
          </div>
        </section>
      </main>

      <KoomboFooter />
    </div>
  );
}