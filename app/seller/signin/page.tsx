'use client';

/**
 * Seller sign-in page: save as app/seller/signin/page.tsx
 * Sign-in only (email + password, or Google). New sellers are sent to the listing flow.
 */
import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import GoogleButton from '../../components/GoogleButton';
import SiteHeader from '../../components/SiteHeader';
import KoomboFooter from '../../components/Footer';
import { getApiBaseUrl } from '../../../lib/auth-config';
import { getSellerAppUrl } from '../../../lib/seller-app-url';

const API_BASE = getApiBaseUrl();
const CREATE_ACCOUNT_HREF = '/seller/setup'; // Canonical seller account-creation route
// Local photo: put your image at public/seller-signin.jpg. Until it exists, the original photo below is shown.
const PHOTO = '/seller-signin.jpg';
const FALLBACK_PHOTO = 'https://images.unsplash.com/photo-1546213290-e1b492ab3eee?auto=format&fit=crop&w=1400&q=80';

/* 16px text on phones stops iOS from zooming the page when a field is focused. */
const inputClass =
  'block h-12 w-full rounded-xl border border-stone-200 bg-white px-4 text-base text-stone-900 outline-none transition placeholder:text-stone-400 hover:border-stone-300 focus:border-[#5B21B6] focus:ring-4 focus:ring-[#5B21B6]/15 disabled:bg-stone-50 disabled:text-stone-400';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function safeNext(value: string | null) {
  return value?.startsWith('/') && !value.startsWith('//') ? value : null;
}

export default function SellerSignInPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const requestedEmail = new URLSearchParams(window.location.search).get('email');
    if (requestedEmail) setEmail(requestedEmail.trim().toLowerCase());
  }, []);

  function destination(id: string, token: string) {
    const query = new URLSearchParams(window.location.search);
    const next = safeNext(query.get('next'));
    if (next) return getSellerAppUrl(next);
    return getSellerAppUrl(`/sellers/${encodeURIComponent(id)}#seller_token=${encodeURIComponent(token)}`);
  }

  function startSession(data: any) {
    const seller = data?.seller || data?.data?.seller || data?.data || null;
    const id = seller?.id || seller?._id || data?.sellerId || data?.id;
    const token = data?.token || data?.accessToken || data?.data?.token;
    if (!token || !id) throw new Error('Your account response was incomplete. Please try again.');
    const sellerId = String(id);
    const sessionToken = String(token);
    localStorage.setItem('seller_id', sellerId);
    localStorage.setItem('sellerId', sellerId);
    localStorage.setItem('seller_token', sessionToken);
    localStorage.setItem('token', sessionToken);
    window.location.assign(destination(sellerId, sessionToken));
  }

  function friendly(cause: unknown, fallback: string) {
    if (cause instanceof TypeError) return 'Could not reach the seller service. Check your connection and try again.';
    return cause instanceof Error ? cause.message : fallback;
  }

  async function handleGoogleCredential(credential: string) {
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE}/api/sellers/auth/google`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ credential }),
      });
      const data = await response.json().catch(() => null);
      if (response.status === 404) throw new Error('Google seller sign-in is unavailable right now. Please use email and password.');
      if (!response.ok) throw new Error(data?.error || data?.message || 'Google sign-in failed. Try email and password instead.');
      startSession(data);
    } catch (cause) {
      setError(friendly(cause, 'Google sign-in failed. Please try again.'));
      setLoading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const form = new FormData(event.currentTarget);
    const submittedEmail = String(form.get('email') || '').trim().toLowerCase();
    const password = String(form.get('password') || '');
    if (!EMAIL_PATTERN.test(submittedEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE}/api/sellers/auth/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ email: submittedEmail, password }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 401) throw new Error(data?.error || 'Email or password is incorrect. Check your details and try again.');
        throw new Error(data?.error || data?.message || 'Could not sign you in. Please try again.');
      }
      startSession(data);
    } catch (cause) {
      setError(friendly(cause, 'Something went wrong. Please try again.'));
      setLoading(false);
    }
  }

  return (
    <>
      <SiteHeader />
      {/* Phones: no top padding or side gutters, so the photo runs to the very top edge under the fixed header.
          Desktop (lg+): full-bleed, the photo covers the left side under the header with a slanted right edge. */}
      <main className="ks flex min-h-[100dvh] flex-col bg-white px-0 pb-0 pt-0 text-[#1E1033] sm:bg-[#F3EDFC] sm:px-6 sm:pb-8 sm:pt-[112px] lg:bg-white lg:px-0 lg:pb-0 lg:pt-0">
        <style jsx global>{`
          .ks, .ks input, .ks button { font-family: "Inter", "Segoe UI", "Helvetica Neue", Arial, sans-serif; }
          @keyframes ks-rise { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
          .ks-rise { animation: ks-rise .5s cubic-bezier(.16,1,.3,1) both; }
          @media (prefers-reduced-motion: reduce) { .ks-rise { animation: none; } }
        `}</style>

        <div className="ks-rise mx-auto flex w-full max-w-[1080px] flex-1 flex-col overflow-hidden bg-white sm:flex-none sm:rounded-[32px] sm:shadow-[0_30px_80px_-40px_rgba(53,16,111,.55)] sm:ring-1 sm:ring-[#5B21B6]/10 lg:min-h-[620px] lg:max-w-none lg:flex-1 lg:flex-row lg:rounded-none lg:shadow-none lg:ring-0">
          {/* PHOTO PANEL: on phones it is taller by the header height (88px) so it covers the top of the page.
              On desktop it fills the left side full height with a slanted right edge. */}
          <aside className="relative h-[calc(88px+12rem)] shrink-0 overflow-hidden bg-[#35106F] min-[400px]:h-[calc(88px+13rem)] sm:h-64 [@media(max-height:500px)]:h-[calc(88px+6rem)] sm:[@media(max-height:500px)]:h-40 lg:h-auto lg:w-[50%] lg:[clip-path:polygon(0_0,100%_0,91%_100%,0_100%)]">
            <img
              src={PHOTO}
              alt="A shopper browsing products on her phone"
              onError={(e) => {
                const img = e.currentTarget;
                if (img.src !== FALLBACK_PHOTO) img.src = FALLBACK_PHOTO;
              }}
              className="absolute inset-0 h-full w-full object-cover object-[center_30%]"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(53,16,111,.6)_0%,rgba(53,16,111,.25)_45%,rgba(30,16,51,.85)_100%)]" />

            {/* Top bar sits just below the fixed site header on phones and desktop; the header already shows the logo there */}
            <div className="absolute inset-x-0 top-[92px] flex items-center justify-end gap-3 p-4 sm:top-0 sm:justify-between sm:p-6 lg:top-[88px] lg:px-9">
              <Link href="/" className="hidden text-2xl font-bold tracking-tight text-white sm:block">
                koombo<span className="text-[#C4B5FD]">.</span>
              </Link>
              <Link
                href="/"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/15 px-3.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/25 sm:text-sm"
              >
                <ArrowLeft size={15} /> Marketplace
              </Link>
            </div>

            {/* Headline on the photo: phones get a short one, desktop gets the full block (extra right padding clears the slant) */}
            <div className="absolute inset-x-0 bottom-0 p-4 pb-9 text-white sm:p-6 sm:pb-10 lg:p-9 lg:pb-9 lg:pr-[14%]">
              <p className="max-w-[16rem] text-[22px] font-semibold leading-[1.12] tracking-[-0.025em] sm:max-w-xs sm:text-[26px] lg:text-[36px] lg:leading-[1.08]">
                Your shop is waiting for you.
              </p>
              <p className="mt-3 hidden max-w-[17rem] text-sm leading-6 text-white/80 lg:block">
                Check new orders, update listings and reply to buyers from one place.
              </p>
            </div>
          </aside>

          {/* FORM PANEL: overlaps the photo like a bottom sheet on small screens; on desktop it is the right column, padded below the fixed header */}
          <section className="relative -mt-6 flex flex-1 flex-col rounded-t-[26px] bg-white px-5 pb-[max(2rem,calc(env(safe-area-inset-bottom)+1.25rem))] pt-7 sm:-mt-7 sm:rounded-t-[30px] sm:px-10 sm:pb-10 sm:pt-9 lg:mt-0 lg:items-center lg:justify-center lg:rounded-none lg:px-14 lg:pb-12 lg:pt-32">
            <div className="mx-auto w-full max-w-[420px]">
              <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.03em] sm:text-[32px]">Welcome back</h1>
              <p className="mt-1.5 text-[15px] leading-6 text-stone-600">Sign in to manage your shop and listings.</p>

              <div className="mt-6">
                <GoogleButton text="signin_with" onCredential={handleGoogleCredential} disabled={loading} onError={setError} />
              </div>

              <div className="my-5 flex items-center gap-3 text-xs font-medium text-stone-400">
                <span className="h-px flex-1 bg-stone-200" />
                or use email
                <span className="h-px flex-1 bg-stone-200" />
              </div>

              <form onSubmit={submit} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="seller-email" className="mb-1.5 block text-sm font-semibold text-stone-700">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                    <input
                      id="seller-email"
                      className={`${inputClass} pl-11`}
                      type="email"
                      name="email"
                      autoComplete="email"
                      inputMode="email"
                      autoCapitalize="none"
                      placeholder="you@example.com"
                      required
                      disabled={loading}
                      value={email}
                      onChange={(event) => { setEmail(event.target.value); setError(''); }}
                      aria-invalid={Boolean(error)}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="seller-password" className="mb-1.5 block text-sm font-semibold text-stone-700">
                    Password
                  </label>
                  <div className="relative">
                    <LockKeyhole size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                    <input
                      id="seller-password"
                      className={`${inputClass} pl-11 pr-12`}
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      required
                      disabled={loading}
                      onChange={() => setError('')}
                      aria-invalid={Boolean(error)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                      className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-stone-400 transition hover:text-stone-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5B21B6]"
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#5B21B6] px-5 text-[15px] font-semibold text-white shadow-[0_12px_28px_-12px_rgba(91,33,182,.75)] transition hover:bg-[#4C1D95] active:scale-[0.99] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:cursor-wait disabled:opacity-60"
                >
                  {loading ? 'Signing you in…' : 'Sign in'}
                  {!loading && <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />}
                </button>
              </form>

              <div className="mt-6 flex flex-col items-start justify-between gap-1 rounded-xl bg-[#F5F3FF] px-4 py-3 min-[400px]:flex-row min-[400px]:items-center min-[400px]:gap-3">
                <p className="text-sm text-stone-600">New to Koombo?</p>
                <Link href={CREATE_ACCOUNT_HREF} className="text-sm font-semibold text-[#5B21B6] underline-offset-4 hover:underline">
                  Create a seller account
                </Link>
              </div>

              <p className="mt-5 text-center text-xs leading-5 text-stone-500">
                By signing in, you agree to Koombo’s{' '}
                <Link href="/terms" className="font-semibold text-stone-700 underline underline-offset-2">Terms</Link> and{' '}
                <Link href="/privacy-policy" className="font-semibold text-stone-700 underline underline-offset-2">Privacy Policy</Link>.
              </p>
            </div>
          </section>
        </div>
      </main>

      {/* Footer: hidden on phones and tablets, shown from lg up */}
      <div className="hidden lg:block">
        <KoomboFooter />
      </div>
    </>
  );
}