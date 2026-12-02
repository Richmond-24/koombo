'use client';

import { useEffect, useId, useRef, useState } from 'react';
import GoogleButton from './GoogleButton';

export type AuthMode = 'signin' | 'signup';
export type AuthProvider = 'google';

type AuthModalProps = {
  open: boolean;
  onClose: () => void;
  initialMode?: AuthMode;
  onProvider?: (provider: AuthProvider, mode: AuthMode) => void;
  onGoogleCredential?: (credential: string) => void;
  onGoogleError?: (message: string) => void;
  onEmailContinue?: (details: { name: string; email: string; phone: string }, mode: AuthMode) => void;
  termsHref?: string;
  privacyHref?: string;
  providerLoading?: boolean;
  providerError?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function TagIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden fill="none" stroke="#5420A8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.6 13.4 13.400 20.600a2 2 0 0 1-2.800 0L3 13V3h10l7.600 7.600a2 2 0 0 1 0 2.800z" />
      <circle cx="7.500" cy="7.500" r="1.200" fill="#5420A8" />
    </svg>
  );
}

export default function AuthModal({
  open,
  onClose,
  initialMode = 'signin',
  onProvider,
  onGoogleCredential,
  onGoogleError,
  onEmailContinue,
  termsHref = '/terms',
  privacyHref = '/privacy',
  providerLoading = false,
  providerError = '',
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const emailRef = useRef<HTMLInputElement>(null);
  const titleId = useId();

  const isSignIn = mode === 'signin';
  const valid = EMAIL_RE.test(email.trim());

  // reset when reopened
  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setName('');
      setEmail('');
      setPhone('');
    }
  }, [open, initialMode]);

  // esc to close + lock body scroll
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const provider = (p: AuthProvider) => onProvider?.(p, mode);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (valid && (isSignIn || name.trim())) onEmailContinue?.({ name: name.trim(), email: email.trim(), phone: phone.trim() }, mode);
  };

  const pill =
    'flex h-12 w-full items-center justify-center gap-3 rounded-full bg-[#EFEFEF] px-5 text-[15px] font-bold text-[#111111] transition duration-200 hover:bg-[#E4E4E4] active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5420A8]';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4"
      role="presentation"
    >
      <style>{`
        @keyframes ka-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes ka-pop { from { opacity: 0; transform: translateY(24px) scale(.97); } to { opacity: 1; transform: none; } }
        @keyframes ka-sheet { from { transform: translateY(100%); } to { transform: none; } }
        @keyframes ka-drop { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
        .ka-fade { animation: ka-fade .2s ease forwards; }
        .ka-modal { animation: ka-sheet .35s cubic-bezier(.2,.8,.2,1) forwards; }
        .ka-drop { animation: ka-drop .22s ease forwards; }
        @media (min-width: 640px) { .ka-modal { animation: ka-pop .3s cubic-bezier(.2,.8,.2,1) forwards; } }
        @media (prefers-reduced-motion: reduce) { .ka-fade, .ka-modal, .ka-drop { animation: none !important; } }
      `}</style>

      {/* backdrop */}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="ka-fade absolute inset-0 cursor-default bg-black/55"
      />

      {/* dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="ka-modal relative flex max-h-[94dvh] w-full max-w-[440px] flex-col overflow-y-auto rounded-t-[24px] bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 shadow-[0_24px_80px_-20px_rgba(0,0,0,.45)] sm:max-h-[calc(100dvh-2rem)] sm:rounded-[20px]"
      >
        {/* top row */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-10 w-10 place-items-center rounded-full bg-[#EFEFEF] text-[#111111] transition hover:bg-[#E4E4E4] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5420A8]"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setMode(isSignIn ? 'signup' : 'signin')}
            className="rounded-full bg-[#EFEFEF] px-4 py-2 text-sm font-bold text-[#111111] transition hover:bg-[#E4E4E4] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5420A8]"
          >
            {isSignIn ? 'Sign Up' : 'Sign In'}
          </button>
        </div>

        {/* perks banner */}
        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[#F3EDFC] px-4 py-4">
          <TagIcon />
          <p className="text-sm font-bold leading-snug text-[#111111]">
            Sign in or sign up to win Koombo merch and discounts
          </p>
        </div>

        <h2 id={titleId} className="mb-4 mt-7 text-2xl font-black tracking-tight text-[#111111]">
          {isSignIn ? 'Sign In' : 'Sign Up'}
        </h2>

        {/* providers */}
        <div className="space-y-3">
          <GoogleButton
            text={isSignIn ? 'signin_with' : 'signup_with'}
            disabled={providerLoading}
            onCredential={(credential) => onGoogleCredential?.(credential)}
            onError={(message) => onGoogleError?.(message)}
          />
        </div>

        {providerError && (
          <p role="status" className={`mt-3 rounded-xl px-3 py-2 text-xs font-semibold leading-5 ${providerError.startsWith('You’re') ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>
            {providerError}
          </p>
        )}

        {/* divider */}
        <div className="my-5 flex items-center gap-3 text-xs font-bold text-[#5B5B5B]">
          <span className="h-px flex-1 bg-[#DDDDDD]" />
          or
          <span className="h-px flex-1 bg-[#DDDDDD]" />
        </div>

        {/* email */}
        <form onSubmit={submit} noValidate>
          {!isSignIn && (
            <>
              <label htmlFor="koombo-auth-name" className="mb-1.5 block text-sm font-bold text-[#111111]">Full name</label>
              <input
                id="koombo-auth-name"
                type="text"
                autoComplete="name"
                required
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mb-3 h-12 w-full rounded-xl border border-transparent bg-[#EFEFEF] px-4 text-base text-[#111111] outline-none transition placeholder:text-[#8A8A8A] focus:border-[#5420A8] focus:bg-white focus:ring-2 focus:ring-[#5420A8]/25"
              />
            </>
          )}
          <label htmlFor="koombo-auth-email" className="mb-1.5 block text-sm font-bold text-[#111111]">
            Email address
          </label>
          <input
            id="koombo-auth-email"
            ref={emailRef}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-12 w-full rounded-xl border border-transparent bg-[#EFEFEF] px-4 text-base text-[#111111] outline-none transition placeholder:text-[#8A8A8A] focus:border-[#5420A8] focus:bg-white focus:ring-2 focus:ring-[#5420A8]/25"
          />

          {!isSignIn && (
            <>
              <label htmlFor="koombo-auth-phone" className="mb-1.5 mt-3 block text-sm font-bold text-[#111111]">Phone number <span className="font-normal text-gray-500">(optional)</span></label>
              <input
                id="koombo-auth-phone"
                type="tel"
                autoComplete="tel"
                placeholder="+233 ..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-12 w-full rounded-xl border border-transparent bg-[#EFEFEF] px-4 text-base text-[#111111] outline-none transition placeholder:text-[#8A8A8A] focus:border-[#5420A8] focus:bg-white focus:ring-2 focus:ring-[#5420A8]/25"
              />
            </>
          )}

          <button
            type="submit"
            disabled={!valid || (!isSignIn && !name.trim()) || providerLoading}
            className="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-[#5420A8] px-5 text-[15px] font-bold text-white transition duration-200 hover:bg-[#35106F] active:scale-[.98] disabled:cursor-not-allowed disabled:bg-[#F2F2F2] disabled:text-[#B5B5B5] disabled:hover:bg-[#F2F2F2] disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5420A8] focus-visible:ring-offset-2"
          >
            {isSignIn ? 'Continue to Sign In' : providerLoading ? 'Submitting…' : 'Enter the prize draw'}
          </button>
        </form>

        <p className="mt-4 text-xs leading-5 text-[#5B5B5B]">
          {isSignIn ? 'By tapping any “Continue” button, you agree to Koombo’s ' : 'Join the Koombo Bonanza for prize draw updates. By submitting, you agree to Koombo’s '}
          <a href={termsHref} className="font-medium text-[#5420A8] underline underline-offset-2">Terms</a>{' '}
          and{' '}
          <a href={privacyHref} className="font-medium text-[#5420A8] underline underline-offset-2">Privacy Policy</a>.
        </p>
      </div>
    </div>
  );
}
