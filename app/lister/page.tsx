'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import SiteHeader from '../components/SiteHeader';
import KoomboFooter from '../components/Footer';

/* -------------------------------------------------------------------------- */
/* HERO PHOTO                                                                 */
/* Black woman using her phone (Unsplash, Good Faces). To swap the photo,     */
/* change HERO_PHOTO_ID to any Unsplash photo page ID (the code at the end    */
/* of its URL, e.g. unsplash.com/photos/<ID>).                                */
/* -------------------------------------------------------------------------- */

const HERO_PHOTO_ID = 'DavJROC1lBM';
const hero = (w: number, h: number) =>
  `https://unsplash.com/photos/${HERO_PHOTO_ID}/download?w=${w}&h=${h}&fit=crop&crop=faces,entropy&q=75`;

/* Height of the fixed site header on desktop. */
const HEADER_LG = '90px';

/* -------------------------------------------------------------------------- */
/* ICONS                                                                      */
/* -------------------------------------------------------------------------- */

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
    </svg>
  );
}

function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
    </svg>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

function StoreIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9l1.5-5h15L21 9" />
      <path d="M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0" />
      <path d="M5 12v8h14v-8" />
      <path d="M10 20v-4h4v4" />
    </svg>
  );
}

function EyeIcon({ off }: { off?: boolean }) {
  return (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M3 3l18 18" />}
    </svg>
  );
}

function BoltIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8Z" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* SMALL SHARED PIECES                                                        */
/* -------------------------------------------------------------------------- */

function SetupTag({ className = '' }: { className?: string }) {
  return (
    <p
      className={`inline-flex items-center gap-2.5 rounded-lg bg-white py-1 pl-1 pr-3.5 text-[13px] font-extrabold text-[#2E1065] shadow-[0_10px_24px_-10px_rgba(0,0,0,0.55)] ${className}`}
    >
      <span className="grid h-7 w-7 place-items-center rounded-md bg-[#6B21A8] text-white">
        <StoreIcon className="h-4 w-4" />
      </span>
      Koombo Seller Setup
    </p>
  );
}

/* Compact pill used on mobile (one row of three, wraps cleanly on narrow phones) */
function MobileChip({
  icon,
  iconBg,
  label,
}: {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-3.5 text-[13px] font-bold text-[#1a1a1a] shadow-[0_10px_24px_-10px_rgba(0,0,0,0.55)]">
      <span className={`grid h-7 w-7 place-items-center rounded-full text-white ${iconBg}`}>{icon}</span>
      {label}
    </span>
  );
}

/* Card used on the desktop image panel */
function DesktopChip({
  icon,
  iconBg,
  eyebrow,
  eyebrowColor,
  label,
}: {
  icon: React.ReactNode;
  iconBg: string;
  eyebrow: string;
  eyebrowColor: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/40 bg-white/90 px-3.5 py-2.5 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.3)] backdrop-blur-md xl:px-4 xl:py-3">
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white xl:h-10 xl:w-10 ${iconBg}`}>
        {icon}
      </div>
      <div className="text-left">
        <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: eyebrowColor }}>
          {eyebrow}
        </p>
        <p className="whitespace-nowrap text-[13px] font-extrabold text-[#1a1a1a] xl:text-sm">{label}</p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SHARED LOGIN FORM (used by the desktop panel and the mobile sheet)         */
/* -------------------------------------------------------------------------- */

function LoginForm({ mobile = false }: { mobile?: boolean }) {
  const uid = useId();
  const emailId = `${uid}-email`;
  const passId = `${uid}-password`;
  const [showPass, setShowPass] = useState(false);

  const field =
    'w-full rounded-xl border border-[#dcdcdc] bg-[#f7f7f7] px-4 text-base outline-none transition-colors focus:border-[#6B21A8] focus:bg-white focus:ring-2 focus:ring-[#6B21A8]/20';

  return (
    <>
      <button
        type="button"
        className={`flex w-full items-center justify-center gap-3 rounded-xl border border-[#dcdcdc] bg-white text-base font-semibold text-[#333] shadow-sm transition hover:bg-gray-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B21A8] ${
          mobile ? 'h-12 animate-fade-up delay-200' : 'h-[52px] animate-fade-up delay-300'
        }`}
      >
        <GoogleIcon />
        Login with Google
      </button>

      <div className={`relative ${mobile ? 'my-5' : 'my-7'} animate-fade-up delay-300`}>
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#e0e0e0]" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-3 text-[#6b6b6b]">or</span>
        </div>
      </div>

      <form className="animate-fade-up delay-400 space-y-4 sm:space-y-5" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={emailId} className="mb-1.5 block text-sm font-semibold text-[#1a1a1a]">
            Email address
          </label>
          <input
            type="email"
            id={emailId}
            autoComplete="email"
            placeholder="Enter your email"
            className={`${field} h-12 lg:h-[52px]`}
          />
        </div>

        <div>
          <label htmlFor={passId} className="mb-1.5 block text-sm font-semibold text-[#1a1a1a]">
            Password
          </label>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              id={passId}
              autoComplete="current-password"
              placeholder="Enter your password"
              className={`${field} h-12 pr-12 lg:h-[52px]`}
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? 'Hide password' : 'Show password'}
              aria-pressed={showPass}
              className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-[#6b6b6b] transition hover:text-[#6B21A8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B21A8]"
            >
              <EyeIcon off={showPass} />
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="btn-sheen relative h-12 w-full overflow-hidden rounded-xl bg-[#6B21A8] text-base font-bold text-white shadow-[0_12px_26px_-10px_rgba(107,33,168,0.7)] transition-all hover:bg-[#581c87] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B21A8] focus-visible:ring-offset-2 lg:h-[52px]"
        >
          Login with email
        </button>
      </form>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* PAGE                                                                       */
/* -------------------------------------------------------------------------- */

export default function SellerGateway() {
  return (
    <div className="min-h-[100dvh] overflow-x-hidden bg-white font-sans text-[#1a1a1a]">
      <style>{`
        .font-lufga {
          font-family: 'Lufga', ui-sans-serif, system-ui, sans-serif;
        }

        @keyframes fade-up {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        .animate-fade-up { animation: fade-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .animate-fade-in { animation: fade-in 0.9s ease-out both; }
        .delay-100 { animation-delay: 0.1s; }
        .delay-200 { animation-delay: 0.2s; }
        .delay-300 { animation-delay: 0.3s; }
        .delay-400 { animation-delay: 0.4s; }
        .delay-500 { animation-delay: 0.5s; }
        .delay-600 { animation-delay: 0.6s; }

        @keyframes sheet-up {
          from { opacity: 0; transform: translateY(60px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes word-rise {
          from { opacity: 0; transform: translateY(110%); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes sheen {
          0%   { transform: translateX(-130%) skewX(-18deg); }
          60%, 100% { transform: translateX(260%) skewX(-18deg); }
        }

        .animate-sheet-up { animation: sheet-up .9s cubic-bezier(0.16, 1, 0.3, 1) .15s both; }
        /* padding-bottom stops the mask clipping descenders */
        .word-mask { display: block; overflow: hidden; padding-bottom: .08em; }
        .word-mask > span { display: block; animation: word-rise .8s cubic-bezier(0.16, 1, 0.3, 1) both; }

        .btn-sheen::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 40%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.35), transparent);
          animation: sheen 3.6s ease-in-out 1.4s infinite;
          pointer-events: none;
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation: none !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <SiteHeader />

      <main className="lg:flex lg:flex-row lg:items-start lg:pt-[90px]">

        {/* ============================ MOBILE / TABLET (below lg) ============================ */}
        <div className="lg:hidden">
          <section className="relative isolate overflow-hidden bg-[#2E1065] px-5 pb-16 pt-[104px] text-white sm:px-10 sm:pt-[120px]">
            <img
              src={hero(800, 1000)}
              srcSet={`${hero(480, 600)} 480w, ${hero(800, 1000)} 800w, ${hero(1200, 1500)} 1200w`}
              sizes="100vw"
              alt=""
              loading="lazy"
              style={{ objectPosition: 'center 30%' }}
              className="animate-fade-in absolute inset-0 -z-10 h-full w-full object-cover"
            />
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(20,8,50,0.55)_0%,rgba(20,8,50,0.45)_40%,rgba(20,8,50,0.88)_100%)]"
            />

            {/* Same width as the form sheet so both line up on tablets */}
            <div className="mx-auto w-full max-w-md md:max-w-lg">
              <SetupTag className="animate-fade-up" />

              <h2 className="font-lufga mt-4 text-[2.25rem] font-black leading-[1.05] tracking-[-0.03em] min-[400px]:text-[2.5rem] sm:text-5xl">
                <span className="word-mask"><span style={{ animationDelay: '.15s' }}>List smarter.</span></span>
                <span className="word-mask"><span style={{ animationDelay: '.3s' }}>Sell faster.</span></span>
              </h2>

              <p className="animate-fade-up delay-400 mt-3 max-w-[22rem] text-[15px] leading-6 text-white/90 sm:max-w-md sm:text-base">
                Create listings with Shuri AI and get orders and messages straight on Telegram and WhatsApp.
              </p>

              <div className="animate-fade-up delay-500 mt-5 flex flex-wrap gap-2">
                <MobileChip icon={<SparklesIcon className="h-4 w-4" />} iconBg="bg-[#6B21A8]" label="Shuri AI listings" />
                <MobileChip icon={<TelegramIcon className="h-4 w-4" />} iconBg="bg-[#0088cc]" label="Telegram orders" />
                <MobileChip icon={<WhatsAppIcon className="h-4 w-4" />} iconBg="bg-[#25D366]" label="WhatsApp messages" />
              </div>
            </div>
          </section>

          {/* Form sheet overlapping the hero */}
          <section className="animate-sheet-up relative -mt-8 rounded-t-[28px] bg-white px-5 pb-10 pt-3 shadow-[0_-18px_40px_-20px_rgba(20,8,50,0.45)] sm:px-8">
            <div className="mx-auto w-full max-w-md md:max-w-lg">
              <span aria-hidden className="mx-auto mb-5 block h-1.5 w-10 rounded-full bg-[#E4DFF0]" />

              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#F5F3FF]">
                  <Image src="/logo.png" alt="Koombo" width={48} height={48} className="h-7 w-7 object-contain" />
                </span>
                <div>
                  <h1 className="animate-fade-up delay-100 text-2xl font-bold leading-tight tracking-tight">Welcome back</h1>
                  <p className="animate-fade-up delay-200 text-sm text-[#5e5e5e]">Log in to your Seller Setup</p>
                </div>
              </div>

              <div className="mt-6">
                <LoginForm mobile />
              </div>

              <div className="animate-fade-up delay-500 mt-7 flex items-center justify-between gap-3 rounded-2xl bg-[#F5F3FF] p-4">
                <div className="min-w-0">
                  <h3 className="flex items-center gap-1.5 text-[15px] font-bold">
                    <BoltIcon className="h-4 w-4 shrink-0 text-[#6B21A8]" />
                    New to Koombo?
                  </h3>
                  <p className="mt-0.5 text-sm text-[#5e5e5e]">Partner with us today!</p>
                </div>
                <Link
                  href="/lister/setup"
                  className="inline-flex h-11 shrink-0 items-center rounded-xl bg-[#1a1a1a] px-5 text-sm font-bold text-white transition hover:bg-[#333] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B21A8] focus-visible:ring-offset-2"
                >
                  Get started
                </Link>
              </div>

              <p className="animate-fade-up delay-600 mt-6 text-center text-xs leading-relaxed text-[#6b6b6b]">
                By logging in, you agree to Koombo&apos;s Seller{' '}
                <Link href="/terms" className="font-semibold text-[#1a1a1a] underline hover:text-[#6B21A8]">
                  Security Terms
                </Link>.
              </p>
            </div>
          </section>
        </div>

        {/* ===================== DESKTOP LEFT PANEL: LOGIN FORM ===================== */}
        <div
          className="hidden w-1/2 flex-col justify-center px-10 py-12 lg:flex xl:px-20 2xl:px-32"
          style={{ minHeight: `calc(100dvh - ${HEADER_LG})` }}
        >
          <div className="mx-auto w-full max-w-md">
            <h1 className="animate-fade-up delay-100 text-4xl font-bold tracking-tight text-[#1a1a1a]">Welcome back</h1>
            <p className="animate-fade-up delay-200 mt-3 text-base text-[#5e5e5e]">Log in to your Koombo Seller Setup</p>

            <div className="mt-8">
              <LoginForm />
            </div>

            <div className="animate-fade-up delay-500 mt-9 flex items-center justify-between gap-4 border-t border-[#e0e0e0] pt-7">
              <div>
                <h3 className="text-base font-bold text-[#1a1a1a]">New to Koombo?</h3>
                <p className="mt-1 text-sm text-[#5e5e5e]">Partner with us today!</p>
              </div>
              <Link
                href="/lister/setup"
                className="shrink-0 rounded-lg border border-[#dcdcdc] bg-white px-6 py-2.5 text-sm font-bold text-[#1a1a1a] transition hover:border-[#bbb] hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B21A8]"
              >
                Get started
              </Link>
            </div>

            <p className="animate-fade-up delay-500 mt-7 text-xs leading-relaxed text-[#6b6b6b]">
              By logging in, you agree to Koombo&apos;s Seller{' '}
              <Link href="/terms" className="font-semibold text-[#1a1a1a] underline hover:text-[#6B21A8]">
                Security Terms
              </Link>.
            </p>
          </div>
        </div>

        {/* ================= DESKTOP RIGHT PANEL: IMAGE + OVERLAY (sticky, fills the viewport) ================= */}
        <div
          className="relative isolate hidden w-1/2 overflow-hidden bg-[#2E1065] lg:sticky lg:top-[90px] lg:flex lg:items-center lg:justify-center"
          style={{ height: `calc(100dvh - ${HEADER_LG})` }}
        >
          <img
            src={hero(1000, 1250)}
            srcSet={`${hero(800, 1000)} 800w, ${hero(1200, 1500)} 1200w, ${hero(1800, 2250)} 1800w`}
            sizes="50vw"
            alt=""
            loading="lazy"
            style={{ objectPosition: 'center 25%' }}
            className="animate-fade-in absolute inset-0 -z-10 h-full w-full object-cover"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-black/45 via-black/30 to-black/65" />

          <div className="flex max-w-xl flex-col items-center px-6 text-center xl:px-8">
            <SetupTag className="animate-fade-up mb-5" />

            <h2 className="font-lufga animate-fade-up delay-100 text-4xl font-black uppercase leading-[1.08] tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] xl:text-5xl 2xl:text-6xl">
              List Smarter.<br />Sell Faster.
            </h2>

            <div className="animate-fade-up delay-200 mx-auto mt-6 max-w-lg rounded-2xl border border-white/10 bg-black/40 px-5 py-3.5 backdrop-blur-md">
              <p className="text-sm font-medium leading-relaxed text-white xl:text-base">
                Use <span className="font-bold text-[#c4a5ff]">Shuri AI</span> to create perfect product listings in seconds. Get orders and messages straight on Telegram and WhatsApp, no extra apps needed.
              </p>
            </div>

            <div className="animate-fade-up delay-300 mt-7 flex flex-wrap items-center justify-center gap-2.5 xl:gap-3">
              <DesktopChip
                icon={<SparklesIcon className="h-5 w-5" />}
                iconBg="bg-[#6B21A8]"
                eyebrow="Shuri AI"
                eyebrowColor="#6B21A8"
                label="Real-time Listing"
              />
              <DesktopChip
                icon={<TelegramIcon className="h-5 w-5" />}
                iconBg="bg-[#0088cc]"
                eyebrow="Orders"
                eyebrowColor="#0088cc"
                label="On Telegram"
              />
              <DesktopChip
                icon={<WhatsAppIcon className="h-5 w-5" />}
                iconBg="bg-[#25D366]"
                eyebrow="Messages"
                eyebrowColor="#128C7E"
                label="On WhatsApp"
              />
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER: hidden on mobile, shown from lg and up */}
      <div className="hidden lg:block">
        <KoomboFooter />
      </div>
    </div>
  );
}