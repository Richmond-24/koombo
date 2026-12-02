"use client";

import { useEffect, useMemo, useRef, useState, ReactNode } from "react";
import Onboarding from "./Onboarding";
import GoogleButton, { decodeGoogleCredential } from "../GoogleButton";
import { getSellerAppUrl } from "../../../lib/seller-app-url";
import { GOOGLE_CLIENT_ID } from "../../../lib/auth-config";
import SiteHeader from "../SiteHeader";
import { connectSellerTelegram, createConnectNonce, fetchTelegramConfig, openTelegramDeepLink, pollTelegramConnect } from "../../../lib/telegram-connect";

/* ============ CONFIG (royal purple: #5B21B6 / hover #4C1D95 / dark #24133F) ============ */
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE ||
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:5000" : "https://unimart-backend-2.onrender.com")
).replace(/\/+$/, "").replace(/\/api$/i, "");

/* The wizard is 5 steps:
   1 shop name · 2 contact · 3 location + categories · 4 Telegram (optional) · 5 sign-in */
const TOTAL_STEPS = 5;
const SELLER_SIGNUP_DRAFT_KEY = "koombo_seller_signup_draft_v2";

interface SellerFormData { fullName: string; businessName: string; phone: string; email: string; password: string; location: string; categories: string[]; sellerType: string }
type CredentialMethod = "email" | "google";

const CATEGORIES = ["Fashion", "Electronics", "Phones & Accessories", "Food", "Books", "Beauty", "Home & Furniture", "Services", "Sports", "Other"];
const CATEGORY_EMOJI: Record<string, string> = {
  Fashion: "👗",
  Electronics: "🔌",
  "Phones & Accessories": "📱",
  Food: "🍲",
  Books: "📚",
  Beauty: "💄",
  "Home & Furniture": "🛋️",
  Services: "🛠️",
  Sports: "⚽",
  Other: "✨",
};
const LOCATIONS = ["Sunyani", "Kumasi", "Accra", "Takoradi", "Cape Coast", "Tamale", "Other"];

const STEP_META = [
  { title: "Let's name your shop.", sub: "Pick the username and shop name buyers will see.", left: "About 2 min left" },
  { title: "How can we reach you?", sub: "For account security and seller updates only.", left: "About 90 sec left" },
  { title: "Where do you sell?", sub: "Choose your town and tap everything you sell.", left: "About 1 min left" },
  { title: "Get buyer messages on Telegram.", sub: "Optional. You can also do this later from your dashboard.", left: "30 sec left" },
  { title: "Last step: create your account.", sub: "Sign up with Google, or use your name, email and a password.", left: "Almost done" },
];

/* ============ ICONS ============ */
const ico = (d: string, size = 20, fill = false, sw = 2.5) => () => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const Icons = {
  ChevronRight: ico("m9 18 6-6-6-6"),
  ChevronLeft: ico("m15 18-6-6 6-6"),
  ChevronDown: ico("m6 9 6 6 6-6", 18),
  Check: ico("M20 6 9 17l-5-5", 18, false, 3),
  User: ico("M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8", 22, false, 2),
  Store: ico("M3 9l1-5h16l1 5M5 9v11h14V9M9 20v-5h6v5", 22, false, 2),
  Telegram: ico("M21.7 3.2 18.4 20c-.2 1.2-.9 1.5-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.2L5.8 13.6.9 12c-1.1-.3-1.1-1.1.2-1.6L20.3 3c.9-.3 1.7.2 1.4.2Z", 20, true),
  Message: ico("M21 11.5a8.4 8.4 0 0 1-9 8.5 9.5 9.5 0 0 1-4-.9L3 21l1.9-4.7A8.2 8.2 0 0 1 3 11.5 8.5 8.5 0 1 1 21 11.5Z", 21, false, 2),
  Camera: ico("M15 18H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2l1.2-2h5.6L14 6h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8", 22, false, 2),
  Shield: ico("M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10ZM9 12l2 2 4-4", 20, false, 2),
  ArrowUpRight: ico("M7 17 17 7M7 7h10v10", 18),
  Sparkles: ico("m12 3-1.4 4.1L7 8.5l3.6 1.4L12 14l1.4-4.1L17 8.5l-3.6-1.4L12 3Z", 20, false, 2),
  Image: ico("M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M9 9.5a1 1 0 1 0 2 0 1 1 0 0 0-2 0", 26, false, 1.8),
};

/* ============ ANIMATION ============ */
function useInView() {
  const ref = useRef<HTMLDivElement>(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new IntersectionObserver(([e]) => setV(e.isIntersecting), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return [ref, v] as const;
}

function FadeIn({ children, delay = 0, className = "", from = "up" }: { children: ReactNode; delay?: number; className?: string; from?: "up" | "left" | "right" | "scale" }) {
  const [ref, v] = useInView();
  const hidden = { up: "translate-y-10", left: "-translate-x-10", right: "translate-x-10", scale: "scale-90" }[from];
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`transition-all duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] ${v ? "opacity-100 translate-x-0 translate-y-0 scale-100" : `opacity-0 ${hidden}`} ${className}`}>
      {children}
    </div>
  );
}

/* ============ BOT ICON ============ */
function ModernBotIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none">
      <defs><linearGradient id="botGradient" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#8B5CF6" /><stop offset="100%" stopColor="#5B21B6" /></linearGradient></defs>
      <rect x="15" y="20" width="70" height="60" rx="20" fill="url(#botGradient)" />
      <rect x="25" y="30" width="50" height="35" rx="12" fill="white" fillOpacity=".9" />
      <circle cx="38" cy="47" r="4" fill="#5B21B6" /><circle cx="62" cy="47" r="4" fill="#5B21B6" />
      <rect x="42" y="56" width="16" height="4" rx="2" fill="#5B21B6" fillOpacity=".6" />
      <path d="M50 20V10" stroke="white" strokeWidth="4" strokeLinecap="round" /><circle cx="50" cy="8" r="4" fill="#8B5CF6" />
    </svg>
  );
}

/* ============ BRAND MARQUEE ============ */
function BrandMarquee() {
  const brands = ["NIKE", "adidas", "Apple", "GUCCI", "DIOR", "Samsung", "PUMA"];
  return (
    <section className="bg-white border-b border-slate-100 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-[#5B21B6]">Trusted Brands</p>
        <h2 className="mt-1 mb-6 text-xl sm:text-2xl font-extrabold tracking-tight">Shop from your favorite brands</h2>
        <div className="relative overflow-hidden">
          <div className="flex whitespace-nowrap animate-marquee">
            {[...brands, ...brands, ...brands].map((b, i) => (
              <span key={i} className="mx-8 sm:mx-12 text-2xl font-black tracking-tight text-[#5B21B6] opacity-60 hover:opacity-100 transition-opacity">{b}</span>
            ))}
          </div>
          <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-white to-transparent pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-white to-transparent pointer-events-none" />
        </div>
      </div>
    </section>
  );
}

/* ============ TINY ICONS (self-contained) ============ */
function Svg({ children, size = 20, fill = false, sw = 2 }: { children: ReactNode; size?: number; fill?: boolean; sw?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}
const SparklesIcon = ({ size = 16 }: { size?: number }) => <Svg size={size}><path d="m12 3-1.4 4.1L7 8.5l3.6 1.4L12 14l1.4-4.1L17 8.5l-3.6-1.4L12 3Z" /><path d="M19 14v4M17 16h4" /></Svg>;
const ArrowRightIcon = () => <Svg size={20} sw={2.6}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>;
const CheckIcon = ({ size = 14 }: { size?: number }) => <Svg size={size} sw={3}><path d="M20 6 9 17l-5-5" /></Svg>;
const TelegramIcon = ({ size = 18 }: { size?: number }) => <Svg size={size} fill><path d="M21.7 3.2 18.4 20c-.2 1.2-.9 1.5-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.2L5.8 13.6.9 12c-1.1-.3-1.1-1.1.2-1.6L20.3 3c.9-.3 1.7.2 1.4.2Z" /></Svg>;
const StoreIcon = ({ size = 18 }: { size?: number }) => <Svg size={size}><path d="M3 9l1-5h16l1 5M5 9v11h14V9M9 20v-5h6v5" /></Svg>;
const BellIcon = ({ size = 16 }: { size?: number }) => <Svg size={size}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" /></Svg>;
const BagIcon = ({ size = 20 }: { size?: number }) => <Svg size={size}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" /></Svg>;
const PhoneIcon = ({ size = 20 }: { size?: number }) => <Svg size={size}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.8a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" /></Svg>;
const MailIcon = ({ size = 20 }: { size?: number }) => <Svg size={size}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></Svg>;
const PinIcon = ({ size = 14 }: { size?: number }) => <Svg size={size}><path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></Svg>;
const LockIcon = ({ size = 20 }: { size?: number }) => <Svg size={size}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></Svg>;
const EyeIcon = ({ size = 20 }: { size?: number }) => <Svg size={size}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></Svg>;
const EyeOffIcon = ({ size = 20 }: { size?: number }) => <Svg size={size}><path d="M3 3l18 18M10.6 5.1A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4.2-1M9.9 9.9a3 3 0 0 0 4.2 4.2" /></Svg>;
const Spinner = () => (
  <svg className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".3" strokeWidth="3" />
    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

/* ============ PAYMENT METHODS MARQUEE ============ */
const MastercardMark = () => (
  <svg width="30" height="20" viewBox="0 0 30 20" aria-hidden="true">
    <circle cx="10" cy="10" r="9" fill="#EB001B" />
    <circle cx="20" cy="10" r="9" fill="#F79E0B" fillOpacity=".9" />
  </svg>
);

const CoinMark = ({ label, bg }: { label: string; bg: string }) => (
  <span className="grid h-7 w-7 place-items-center rounded-full text-sm font-black text-white" style={{ background: bg }}>{label}</span>
);

const PAYMENT_METHODS: { name: string; icon: ReactNode }[] = [
  { name: "Mastercard", icon: <MastercardMark /> },
  { name: "Visa", icon: <span className="text-lg font-black italic tracking-tight text-[#1A1F71]">VISA</span> },
  { name: "Apple Pay", icon: <Svg size={22}><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M10 18h4" /></Svg> },
  { name: "Visa Pay", icon: <Svg size={22}><rect x="2" y="5" width="20" height="14" rx="3" /><path d="M2 10h20M6 15h4" /></Svg> },
  { name: "Bitcoin", icon: <CoinMark label="₿" bg="#F7931A" /> },
  { name: "Ethereum", icon: <CoinMark label="Ξ" bg="#627EEA" /> },
  { name: "USDT", icon: <CoinMark label="₮" bg="#26A17B" /> },
  { name: "Mobile Money", icon: <Svg size={22}><path d="M12 2v20M17 6.5C17 4.6 14.8 4 12 4S7 5 7 7.5 9.5 11 12 11.5s5 1.2 5 4S14.8 20 12 20s-5-.6-5-2.5" /></Svg> },
];

function PaymentChip({ name, icon }: { name: string; icon: ReactNode }) {
  return (
    <span className="mx-2.5 inline-flex shrink-0 items-center gap-3 rounded-2xl border border-[#E4DFF0] bg-white px-5 py-3 text-sm font-bold text-[#12161C] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#5B21B6]/40 hover:shadow-lg hover:shadow-[#5B21B6]/15">
      <span className="grid h-8 min-w-8 place-items-center text-[#5B21B6]">{icon}</span>
      {name}
    </span>
  );
}

function PaymentMarquee() {
  const row = [...PAYMENT_METHODS, ...PAYMENT_METHODS, ...PAYMENT_METHODS];
  const reversed = [...PAYMENT_METHODS].reverse();
  const rowReverse = [...reversed, ...reversed, ...reversed];

  return (
    <section className="overflow-hidden border-b border-slate-100 bg-[#F7F5FD]">
      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#5B21B6]">Flexible payments</p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">Pay your way on Koombo</h2>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#5B21B6] ring-1 ring-[#E4DFF0]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping-slow rounded-full bg-emerald-400" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Secure checkout
          </span>
        </div>

        <div className="relative mt-6 space-y-4 overflow-hidden">
          <div className="flex whitespace-nowrap animate-marquee">
            {row.map((m, i) => <PaymentChip key={`a-${i}`} {...m} />)}
          </div>
          <div className="flex whitespace-nowrap animate-marquee-reverse">
            {rowReverse.map((m, i) => <PaymentChip key={`b-${i}`} {...m} />)}
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#F7F5FD] to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#F7F5FD] to-transparent" />
        </div>
      </div>
    </section>
  );
}

/* Unsplash photo helper. If an image cannot load, it hides itself and the gradient/icon underneath stays visible. */
const unsplash = (id: string, w = 480) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
const PHOTOS = {
  cover: "photo-1441986300917-64674bd600d8",
  profile: "photo-1531384441138-2736e62e0919",
  jacket: "photo-1551028719-00167b16eac5",
  sneakers: "photo-1542291026-7eec264c27ff",
  tote: "photo-1584917865442-de89df76afd3",
};

function Photo({ id, w = 480, className = "" }: { id: string; w?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={unsplash(id, w)}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
    />
  );
}

/* ============ SELLER SETUP INTRO ============ */
function SellerIntro({ onStart, totalSteps = 6 }: { onStart: () => void; totalSteps?: number }) {
  const perks = ["Free to join", "Takes about 2 minutes", "Go live today"];

  return (
    <section className="relative overflow-hidden bg-white px-4 pb-14 pt-[96px] sm:px-6 sm:pb-20 sm:pt-[116px] lg:pb-24 lg:pt-[128px]">
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.02fr_.98fr] lg:gap-16">
        {/* ---------- TEXT SIDE ---------- */}
        <div className="text-center lg:text-left">
          <p className="ki-rise inline-flex items-center gap-2 rounded-full border border-[#E4DFF0] bg-white/80 px-3.5 py-2 text-xs font-bold text-[#5B21B6] shadow-sm backdrop-blur sm:text-sm">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-[#5B21B6] text-white"><SparklesIcon size={12} /></span>
            First time on Koombo
          </p>

          <h1
            className="ki-rise mt-5 text-[2.7rem] font-extrabold leading-[1.02] tracking-[-0.045em] text-[#12161C] min-[400px]:text-[3.1rem] sm:text-7xl lg:text-[4.5rem] xl:text-[5rem]"
            style={{ fontFamily: "'DM Sans', 'Inter', sans-serif", animationDelay: ".08s" }}
          >
            Set up your{" "}
            <span className="bg-gradient-to-r from-[#5B21B6] via-[#7C3AED] to-[#8B5CF6] bg-clip-text text-transparent">seller account</span>
          </h1>

          <p className="ki-rise mx-auto mt-4 max-w-md text-[15px] leading-7 text-slate-600 sm:mt-5 sm:text-lg sm:leading-8 lg:mx-0" style={{ animationDelay: ".16s" }}>
            Tell us about you and your shop, connect Telegram for buyer chats, and you are ready to start selling.
          </p>

          <div className="ki-rise mt-7 flex justify-center sm:mt-9 lg:justify-start" style={{ animationDelay: ".24s" }}>
            <button
              type="button"
              onClick={onStart}
              className="group relative inline-flex h-14 w-full max-w-sm items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-[#5B21B6] px-10 text-lg font-bold text-white shadow-[0_18px_40px_-14px_rgba(91,33,182,0.75)] transition-colors hover:bg-[#4C1D95] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#5B21B6]/30 sm:h-16 sm:w-auto sm:min-w-[240px]"
            >
              Get started
              <ArrowRightIcon />
            </button>
          </div>

          <ul className="ki-rise mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] font-semibold text-slate-600 sm:text-sm lg:justify-start" style={{ animationDelay: ".32s" }}>
            {perks.map((p) => (
              <li key={p} className="inline-flex items-center gap-1.5">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-[#5B21B6]/10 text-[#5B21B6]"><CheckIcon size={12} /></span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        {/* ---------- SHOP PREVIEW CARDS ---------- */}
        <div className="ki-rise relative mx-auto w-full max-w-[360px] pb-4 pt-4 min-[400px]:max-w-[380px] sm:max-w-[420px] md:max-w-[460px]" style={{ animationDelay: ".2s" }} aria-hidden="true">
          <div className="relative overflow-hidden rounded-[28px] border border-[#E4DFF0] bg-white shadow-[0_40px_80px_-35px_rgba(36,19,63,0.55)]">
            <div className="relative h-24 overflow-hidden bg-gradient-to-br from-[#24133F] via-[#5B21B6] to-[#8B5CF6] min-[400px]:h-28">
              <Photo id={PHOTOS.cover} w={900} />
              <span className="absolute inset-0 bg-gradient-to-br from-[#24133F]/85 via-[#5B21B6]/65 to-[#8B5CF6]/45" />
              <span className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10" />
              <span className="absolute -bottom-12 left-12 h-28 w-28 rounded-full bg-white/10" />
              <span className="absolute left-3.5 top-3.5 rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur max-[359px]:hidden">Your shop preview</span>
            </div>

            <div className="px-4 pb-5 sm:px-5">
              <span className="relative -mt-10 grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-3xl border-4 border-white bg-[#F3EFFF] text-[#5B21B6] shadow-md sm:-mt-12 sm:h-24 sm:w-24"><StoreIcon size={30} /><Photo id={PHOTOS.profile} w={320} /></span>

              <div className="mt-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-base font-extrabold tracking-tight text-[#12161C]">
                    <span className="truncate">Richy&apos;s Fashion</span>
                    <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#5B21B6] text-white"><CheckIcon size={10} /></span>
                  </p>
                  <p className="text-xs font-semibold text-slate-500">@richy_fashion</p>
                </div>
                <span className="shrink-0 rounded-full bg-[#5B21B6] px-3.5 py-1.5 text-[11px] font-bold text-white">Follow</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {["Fashion", "Shoes", "Bags"].map((c) => (
                  <span key={c} className="rounded-full bg-[#F3EFFF] px-2.5 py-1 text-[10px] font-bold text-[#5B21B6]">{c}</span>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                {[
                  { n: "Leather jacket", p: "GH₵850", g: "from-[#8B5CF6] to-[#5B21B6]", img: PHOTOS.jacket },
                  { n: "Sneakers", p: "GH₵420", g: "from-[#F59E0B] to-[#EA580C]", img: PHOTOS.sneakers },
                  { n: "Tote bag", p: "GH₵180", g: "from-[#10B981] to-[#0D9488]", img: PHOTOS.tote },
                ].map((it) => (
                  <div key={it.n} className="min-w-0">
                    <span className={`relative grid aspect-square place-items-center overflow-hidden rounded-xl bg-gradient-to-br ${it.g} text-white/90`}><BagIcon size={22} /><Photo id={it.img} w={300} /></span>
                    <p className="mt-1.5 truncate text-[11px] font-bold text-[#12161C]">{it.n}</p>
                    <p className="text-[11px] font-extrabold text-[#5B21B6]">{it.p}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-[#F7F5FD] p-2.5 ring-1 ring-[#E4DFF0]">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#0088cc] text-white"><TelegramIcon size={15} /></span>
                <span className="min-w-0 flex-1 text-[11px] font-semibold leading-snug text-slate-600">Buyers message you on Telegram</span>
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#5B21B6]/10 text-[#5B21B6]"><ArrowRightIcon /></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes ki-rise { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
        @keyframes ki-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }
        .ki-rise { opacity: 0; animation: ki-rise .6s cubic-bezier(.16, 1, .3, 1) forwards; }
        .ki-float { animation: ki-float 3.2s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ki-rise { opacity: 1; animation: none; }
          .ki-float { animation: none; }
        }
      `}</style>
    </section>
  );
}

/* ============ WIZARD: LIVE SHOP PREVIEW ============ */
const WIZARD_CHECKLIST = ["Name your shop", "Contact details", "Location and products", "Telegram chats", "Secure sign-in"];

function previewBits(data: SellerFormData) {
  const shop = data.businessName.trim();
  const user = data.fullName.trim().replace(/^@/, "");
  const initial = (shop || user || "K").charAt(0).toUpperCase();
  return { shop, user, initial };
}

/* Desktop side panel: a solid deep royal purple shop card that fills in as the seller types.
   No gradients, no decorative circles. */
function PreviewPanel({ data, subStep, telegramConnected }: { data: SellerFormData; subStep: number; telegramConnected: boolean }) {
  const { shop, user, initial } = previewBits(data);
  const shown = data.categories.slice(0, 4);
  const extra = data.categories.length - shown.length;

  return (
    <div className="rounded-3xl bg-[#4C1D95] p-5 text-white xl:p-6">
      <p className="text-xs font-bold uppercase tracking-[.16em] text-white/60">Shop preview</p>

      <div className="mt-4 flex items-center gap-3">
        <span key={initial} className="animate-fade-in-up grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-xl font-black text-[#4C1D95]">
          {initial}
        </span>
        <div className="min-w-0">
          <p className={`truncate text-lg font-extrabold tracking-tight ${shop ? "text-white" : "text-white/40"}`}>{shop || "Your shop name"}</p>
          <p className={`truncate text-sm font-semibold ${user ? "text-white/70" : "text-white/30"}`}>@{user || "username"}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {data.location ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white">
            <PinIcon size={11} /> {data.location}
          </span>
        ) : (
          <span className="rounded-full border border-dashed border-white/30 px-2.5 py-1 text-[11px] font-semibold text-white/40">Location</span>
        )}
        {shown.length === 0 && (
          <span className="rounded-full border border-dashed border-white/30 px-2.5 py-1 text-[11px] font-semibold text-white/40">Categories</span>
        )}
        {shown.map((c) => (
          <span key={c} className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white">{c}</span>
        ))}
        {extra > 0 && <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white/70">+{extra}</span>}
      </div>

      <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-white/10 p-2.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#0088cc] text-white"><TelegramIcon size={15} /></span>
        <span className="min-w-0 flex-1 text-[11px] font-semibold leading-snug text-white/80">
          {telegramConnected ? "Telegram connected" : "Buyers message you on Telegram"}
        </span>
      </div>

      <ul className="mt-5 space-y-2.5 border-t border-white/15 pt-5">
        {WIZARD_CHECKLIST.map((label, i) => {
          const done = subStep > i + 1;
          const current = subStep === i + 1;
          return (
            <li key={label} className="flex items-center gap-3 text-sm font-semibold">
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-black ${done ? "bg-white text-[#4C1D95]" : current ? "border-2 border-white text-white" : "bg-white/10 text-white/50"}`}>
                {done ? <CheckIcon size={12} /> : i + 1}
              </span>
              <span className={done ? "text-white/50 line-through" : current ? "text-white" : "text-white/50"}>{label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* Mobile: a slim solid deep royal purple strip so the seller still sees their shop taking shape. */
function MiniPreview({ data, subStep }: { data: SellerFormData; subStep: number }) {
  const { shop, user, initial } = previewBits(data);
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-[#4C1D95] p-3 text-white">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-base font-black text-[#4C1D95]">{initial}</span>
      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm font-extrabold ${shop ? "text-white" : "text-white/40"}`}>{shop || "Your shop name"}</p>
        <p className={`truncate text-xs font-semibold ${user ? "text-white/70" : "text-white/30"}`}>@{user || "username"}</p>
      </div>
      <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white">{subStep}/{TOTAL_STEPS}</span>
    </div>
  );
}

/* Labelled input with a leading icon and a green tick once the value is valid. */
function Field({ id, label, icon, valid = false, children }: { id: string; label: string; icon: ReactNode; valid?: boolean; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-extrabold text-[#12161C]">{label}</label>
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 grid -translate-y-1/2 place-items-center text-[#8B5CF6]">{icon}</span>
        {children}
        {valid && (
          <span className="animate-fade-in-up pointer-events-none absolute right-4 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-emerald-500 text-white">
            <CheckIcon size={12} />
          </span>
        )}
      </div>
    </div>
  );
}

/* ============ MAIN ============ */
export default function TelegramListPage() {
  // /seller/setup should open the first signup field immediately. The intro
  // screen added an extra click between the seller CTA and account creation.
  const [showIntro, setShowIntro] = useState(false);
  const [step, setStep] = useState(1);
  const [subStep, setSubStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [credentialMethod, setCredentialMethod] = useState<CredentialMethod>(GOOGLE_CLIENT_ID ? "google" : "email");
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [googleCredential, setGoogleCredential] = useState("");
  const [telegramConnectionToken, setTelegramConnectionToken] = useState<string | null>(null);
  const [telegramConnected, setTelegramConnected] = useState(false);
  const [telegramNotice, setTelegramNotice] = useState("");
  // sellerType is no longer asked in the wizard; keep a default so the backend payload stays valid.
  const [formData, setFormData] = useState<SellerFormData>({ fullName: "", businessName: "", phone: "", email: "", password: "", location: "", categories: [], sellerType: "individual" });
  const [telegramBotUsername, setTelegramBotUsername] = useState(() => (process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "").replace(/^@/, "").trim());
  const [draftRestored, setDraftRestored] = useState(false);
  const firstRender = useRef(true);

  // Keep non-secret signup details when the user refreshes or returns to this
  // tab. Passwords and Google credentials are deliberately never persisted.
  useEffect(() => {
    try {
      const rawDraft = window.localStorage.getItem(SELLER_SIGNUP_DRAFT_KEY);
      if (rawDraft) {
        const draft = JSON.parse(rawDraft);
        if (draft?.formData && typeof draft.formData === "object") {
          setFormData((current) => ({ ...current, ...draft.formData, password: "" }));
        }
        if (Number.isInteger(draft?.subStep) && draft.subStep >= 1 && draft.subStep <= TOTAL_STEPS) {
          setSubStep(draft.subStep);
        }
      }
    } catch {
      try { window.localStorage.removeItem(SELLER_SIGNUP_DRAFT_KEY); } catch {}
    } finally {
      setDraftRestored(true);
    }
  }, []);

  useEffect(() => {
    if (!draftRestored) return;
    try {
      const { password: _password, ...safeFormData } = formData;
      window.localStorage.setItem(SELLER_SIGNUP_DRAFT_KEY, JSON.stringify({ formData: safeFormData, subStep }));
    } catch {
      // Signup remains usable when browser storage is unavailable.
    }
  }, [draftRestored, formData, subStep]);

  // The bot handle comes from the backend so the deep link always targets the
  // bot that owns the webhook/poller.
  useEffect(() => {
    let cancelled = false;
    void fetchTelegramConfig().then((config) => {
      if (!cancelled && config.botUsername) setTelegramBotUsername(config.botUsername);
    });
    return () => { cancelled = true; };
  }, []);

  // Bring the next step into view on phones, where steps can be taller than the screen.
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [subStep]);

  const isValidEmail = (value: string) => /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/.test(value.trim());

  const sellerDetailsValid = useMemo(
    () => formData.fullName.trim().length >= 2 && formData.businessName.trim().length >= 2 && formData.phone.trim().length >= 7 && isValidEmail(formData.email) && formData.location.trim().length > 0 && formData.categories.length > 0,
    [formData]
  );

  const updateField = (field: keyof SellerFormData, value: string) => { setFormData((p) => ({ ...p, [field]: value })); setError(""); };
  const toggleCategory = (c: string) => {
    setFormData((p) => ({ ...p, categories: p.categories.includes(c) ? p.categories.filter((i) => i !== c) : [...p.categories, c] }));
    setError("");
  };

  const createSellerAccount = async (forcedMethod?: CredentialMethod): Promise<{ id: string; token: string } | null> => {
    const activeMethod = forcedMethod ?? (credentialMethod === "google" && !GOOGLE_CLIENT_ID ? "email" : credentialMethod);
    let email = formData.email.trim().toLowerCase();
    if (activeMethod === "google") {
      const googleProfile = decodeGoogleCredential(googleCredential);
      if (!googleProfile?.emailVerified || !googleProfile.email) {
        setError("Select a Google account with a verified email before continuing.");
        return null;
      }
      email = googleProfile.email.trim().toLowerCase();
      setFormData((previous) => ({ ...previous, email }));
    }
    if (!sellerDetailsValid) { setError("Please complete all required seller details."); return null; }
    if (activeMethod === "email" && formData.password.length < 8) {
      setError("Your password must be at least 8 characters.");
      return null;
    }
    if (activeMethod === "email" && formData.password !== confirmPassword) {
      setError("Your passwords do not match. Please re-enter them.");
      return null;
    }
    if (activeMethod === "google" && !GOOGLE_CLIENT_ID) {
      setCredentialMethod("email");
      setGoogleCredential("");
      return createSellerAccount("email");
    }
    if (activeMethod === "google" && !googleCredential) { setError("Connect your Google account to continue."); return null; }
    setIsSubmitting(true); setError("");
    try {
      const registrationDetails = { fullName: formData.fullName.trim(), businessName: formData.businessName.trim(), phone: formData.phone.trim(), email, password: activeMethod === "email" ? formData.password : undefined, location: formData.location.trim(), categories: formData.categories, sellerType: formData.sellerType, status: "pending", telegramConnected: false, sendWelcomeEmail: true, referredByCode: typeof window !== 'undefined' ? (new URLSearchParams(window.location.search).get('ref') || new URLSearchParams(window.location.search).get('referredByCode') || window.localStorage.getItem('koombo_referral_code') || undefined) : undefined, referralVisitorId: typeof window !== 'undefined' ? window.localStorage.getItem('koombo_referral_visitor') || undefined : undefined };
      const registrationUrl = activeMethod === "google"
        ? `${API_BASE_URL}/api/sellers/auth/google`
        : `${API_BASE_URL}/api/sellers/register`;
      const response = activeMethod === "google"
        ? await fetch(registrationUrl, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ credential: googleCredential, ...registrationDetails }),
          })
        : await fetch(registrationUrl, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registrationDetails),
      });
      let data: any = null;
      try { data = await response.json(); } catch { data = null; }

      const id = data?.sellerId || data?.seller?.id || data?.seller?._id || data?._id || data?.id || null;
      if (response.status === 409) throw new Error("A seller account already exists for this email. Use the seller dashboard address saved when the account was created.");

      if (!response.ok) {
        if (response.status === 404 && activeMethod === "google") {
          throw new Error(`Google seller authentication endpoint was not found at ${registrationUrl}. Deploy the latest backend and confirm GOOGLE_CLIENT_ID is configured.`);
        }
        if (response.status === 404) {
          throw new Error(`Seller ${"registration"} endpoint was not found (${registrationUrl}). Check that NEXT_PUBLIC_API_BASE points to the seller backend and that this endpoint is deployed.`);
        }
        throw new Error(data?.message || data?.error || `Could not create seller account (HTTP ${response.status}).`);
      }
      if (!id) throw new Error("Seller account was created but no seller ID was returned.");
      const sellerAccountId = String(id);
      if (!data?.token) throw new Error("Seller account was created, but its dashboard session could not be started. Seller ID: " + sellerAccountId);
      const sessionToken = String(data.token);
      window.localStorage.setItem("seller_id", sellerAccountId);
      window.localStorage.setItem("sellerId", sellerAccountId);
      window.localStorage.setItem("seller_token", sessionToken);
      window.localStorage.setItem("token", sessionToken);
      window.localStorage.removeItem("connectorId");
      window.localStorage.removeItem("connector_id");
      window.localStorage.removeItem(SELLER_SIGNUP_DRAFT_KEY);
      setTelegramConnectionToken(data?.telegramConnectionToken || null);
      return { id: sellerAccountId, token: sessionToken };
    } catch (err) {
      console.error("Seller registration error:", err);
      setError(err instanceof Error ? err.message : "Unable to create seller account.");
      return null;
    } finally { setIsSubmitting(false); }
  };

  const connectTelegramForSeller = async () => {
    const sellerId = typeof window !== "undefined" ? window.localStorage.getItem("seller_id") : null;
    const sellerToken = typeof window !== "undefined" ? window.localStorage.getItem("seller_token") : null;

    if (!sellerId || !sellerToken) {
      setTelegramNotice("Finish creating your seller account, then connect Telegram from the dashboard so buyer messages can be linked to the right store.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setTelegramNotice("Connecting Telegram…");

    try {
      const nonce = createConnectNonce();
      const link = await connectSellerTelegram({
        sellerId,
        email: formData.email.trim().toLowerCase() || undefined,
        token: sellerToken || undefined,
        nonce,
      });

      setTelegramConnectionToken(link.telegramLink || null);
      setTelegramConnected(Boolean(link.alreadyConnected));
      setTelegramNotice(link.alreadyConnected
        ? "Telegram is already connected to this seller."
        : "Telegram opened. Press Start in the bot to finish connecting your seller account.");
      if (!link.alreadyConnected) openTelegramDeepLink(link.telegramLink);

      const initialStatus = await pollTelegramConnect({ nonce });
      if (initialStatus?.connected || initialStatus?.status === "connected") {
        setTelegramConnected(true);
        setTelegramNotice("✅ Telegram connected. You can now receive buyer notifications and replies in this chat.");
        return;
      }

      if (initialStatus?.status === "conflict") {
        setError("That Telegram account is already connected to another seller. Sign in to that seller first if you need to switch it.");
        return;
      }
      if (initialStatus?.status === "expired") {
        setError("That Telegram link expired. Please try the Connect Telegram button again.");
        return;
      }

      setTelegramNotice("Telegram opened. Press Start in the bot to finish connecting your seller account.");
      let attempts = 0;
      const statusTimer = window.setInterval(async () => {
        attempts += 1;
        const status = await pollTelegramConnect({ nonce });
        if (status?.connected || status?.status === "connected") {
          window.clearInterval(statusTimer);
          setTelegramConnected(true);
          setTelegramNotice("Telegram connected. Buyer messages can now reach your chat.");
        } else if (status?.status === "conflict" || status?.status === "expired" || attempts >= 40) {
          window.clearInterval(statusTimer);
          if (status?.status === "conflict") {
            setError("That Telegram account is already connected to another seller. Sign in to that seller first if you need to switch it.");
          } else if (status?.status === "expired") {
            setError("That Telegram link expired. Please try the Connect Telegram button again.");
          }
        }
      }, 3000);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to connect Telegram. Please try again.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openTelegramBot = () => {
    if (telegramConnectionToken) {
      openTelegramDeepLink(telegramConnectionToken);
      return;
    }
    void connectTelegramForSeller();
  };

  const handleStart = () => { setStep(1); setSubStep(1); setError(""); window.scrollTo({ top: 0, behavior: "smooth" }); };

  // "Start" on the welcome screen: hide the intro and open the real setup form.
  const handleBeginSetup = () => { setShowIntro(false); handleStart(); };

  const goBack = () => { if (subStep > 1) setSubStep((p) => p - 1); setError(""); };

  const canProceedSubStep = () => {
    switch (subStep) {
      case 1: return formData.fullName.trim().length >= 2 && formData.businessName.trim().length >= 2;
      case 2: return formData.phone.trim().length >= 7 && isValidEmail(formData.email);
      case 3: return formData.location.trim().length > 0 && formData.categories.length > 0;
      // Telegram can be opened later from the dashboard, so this step never blocks.
      case 4: return true;
      case 5:
        return credentialMethod === "google"
          ? googleCredential.length > 0
          : formData.fullName.trim().length >= 2 && isValidEmail(formData.email) && formData.password.length >= 8 && formData.password === confirmPassword;
      default: return false;
    }
  };

  // The dashboard reads the seller session from localStorage, but a fresh tab
  // (or a different subdomain) may not share it, so the token travels in the
  // URL fragment where it never reaches server logs.
  const dashboardHref = (id: string) => {
    const token = typeof window !== "undefined" ? window.localStorage.getItem("seller_token") : null;
    const path = `/sellers/${encodeURIComponent(id)}${token ? `#seller_token=${encodeURIComponent(token)}` : ""}`;
    return getSellerAppUrl(path);
  };

  const handleSubStepNext = async () => {
    if (isSubmitting) return;
    if (!canProceedSubStep()) { setError("Please fill in the required fields."); return; }
    if (subStep < TOTAL_STEPS) { setSubStep((p) => p + 1); setError(""); return; }
    const createdSeller = await createSellerAccount();
    if (createdSeller) {
      // Replace the setup route in browser history so the seller lands on the
      // dashboard immediately and cannot bounce back into the onboarding wizard.
      window.location.replace(dashboardHref(createdSeller.id));
    }
  };

  // 16px+ font on inputs so iOS Safari does not zoom in on focus.
  const inputClass = "h-12 w-full rounded-2xl border-2 border-[#E4DFF0] bg-white pl-11 pr-11 text-base font-semibold text-[#12161C] outline-none transition placeholder:font-medium placeholder:text-slate-400 hover:border-[#C9BEE8] focus:border-[#5B21B6] focus:ring-4 focus:ring-[#5B21B6]/10 sm:h-14 sm:pl-12 sm:pr-12 sm:text-lg";
  const primaryBtn = "inline-flex items-center justify-center gap-2 bg-[#5B21B6] hover:bg-[#4C1D95] text-white rounded-xl font-bold shadow-lg shadow-[#5B21B6]/25 transition-colors";

  const passwordScore = (() => {
    const p = formData.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s += 1;
    if (p.length >= 12) s += 1;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s += 1;
    if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s += 1;
    return s;
  })();
  const passwordLabel = ["", "Weak", "Okay", "Good", "Strong"][passwordScore] || "Weak";
  const passwordColor = ["bg-slate-200", "bg-red-400", "bg-amber-400", "bg-emerald-400", "bg-emerald-500"][passwordScore];

  const meta = STEP_META[subStep - 1] ?? STEP_META[0];

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get('ref') || params.get('referredByCode') || '';
    if (!code) return;

    window.localStorage.setItem('koombo_referral_code', code);
    let visitorId = window.localStorage.getItem('koombo_referral_visitor');
    if (!visitorId) {
      visitorId = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
        ? crypto.randomUUID().replace(/-/g, '')
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
      visitorId = visitorId.slice(0, 80).replace(/[^a-zA-Z0-9_-]/g, '');
      window.localStorage.setItem('koombo_referral_visitor', visitorId);
    }

    const apiBase = (process.env.NEXT_PUBLIC_API_BASE || process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === 'development' ? 'http://localhost:5000' : '')).replace(/\/+$/, '').replace(/\/api$/i, '');
    if (apiBase && visitorId) {
      fetch(`${apiBase}/api/connectors/referral/${encodeURIComponent(code)}/click`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorId }),
        keepalive: true,
      }).catch(() => undefined);
    }
  }, []);

  return (
    <div className="min-h-[100dvh] bg-[#F4F8F9] text-[#12161C] overflow-x-hidden" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      <style jsx global>{`
        html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
        @keyframes gentle-bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-9px)} }
        @keyframes bubble-fade { 0%,100%{opacity:0;transform:translateY(10px) scale(.9)} 10%,90%{opacity:1;transform:none} }
        @keyframes ping-slow { 75%,100%{transform:scale(1.5);opacity:0} }
        @keyframes fade-in-up { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:none} }
        @keyframes marquee { 0%{transform:translateX(0)} 100%{transform:translateX(-33.33%)} }
        @keyframes marquee-reverse { 0%{transform:translateX(-33.33%)} 100%{transform:translateX(0)} }
        @keyframes hdr { from{transform:translateY(-100%)} to{transform:none} }
        .animate-gentle-bounce { animation: gentle-bounce 3s infinite ease-in-out; }
        .animate-bubble-fade { animation: bubble-fade 6s infinite ease-in-out; }
        .animate-ping-slow { animation: ping-slow 2s cubic-bezier(0,0,.2,1) infinite; }
        .animate-fade-in-up { animation: fade-in-up .45s cubic-bezier(.16,1,.3,1) forwards; }
        .animate-marquee { animation: marquee 25s linear infinite; }
        .animate-marquee:hover { animation-play-state: paused; }
        .animate-marquee-reverse { animation: marquee-reverse 28s linear infinite; }
        .animate-marquee-reverse:hover { animation-play-state: paused; }
        .animate-hdr { animation: hdr .6s ease-out; }
        @media (prefers-reduced-motion: reduce) { *,*::before,*::after { animation-duration:.01ms !important; animation-iteration-count:1 !important; scroll-behavior:auto !important; } }
      `}</style>

      <SiteHeader ctaLabel="Become a Vendor" />

      {/* WELCOME SCREEN: shown first, the Start button opens the real setup form */}
      {showIntro && <SellerIntro onStart={handleBeginSetup} totalSteps={TOTAL_STEPS} />}

      {/* SETUP WIZARD: preview on the left, form on the right (desktop); stacked on mobile. */}
      {!showIntro && step > 0 && (
        <main className="min-h-[100dvh] pt-[76px]">
          <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:py-12">
            <div className="lg:grid lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)] lg:items-start lg:gap-10 xl:gap-16">

              {/* ============ LEFT (desktop only): sticky shop preview ============ */}
              <aside className="hidden lg:sticky lg:top-[100px] lg:block">
                <PreviewPanel data={formData} subStep={subStep} telegramConnected={telegramConnected} />
              </aside>

              {/* ============ RIGHT: heading + form ============ */}
              <div className="mx-auto w-full min-w-0 max-w-xl lg:mx-0 lg:max-w-none">

                {/* Mobile / tablet: slim preview strip on top */}
                <div className="mb-5 lg:hidden">
                  <MiniPreview data={formData} subStep={subStep} />
                </div>

                {/* Heading */}
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#5B21B6]">Seller account setup</p>
                    <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{meta.title}</h1>
                    <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">{meta.sub}</p>
                  </div>
                  <span className="mt-0.5 hidden shrink-0 rounded-full bg-violet-100 px-3 py-1.5 text-sm font-bold text-[#5B21B6] sm:inline-block">
                    Step {subStep} of {TOTAL_STEPS}
                  </span>
                </div>

                {/* Progress */}
                <div
                  className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[#E4DFF0]"
                  role="progressbar"
                  aria-valuemin={1}
                  aria-valuemax={TOTAL_STEPS}
                  aria-valuenow={subStep}
                  aria-label="Setup progress"
                >
                  <div
                    className="h-full rounded-full bg-[#5B21B6] transition-[width] duration-500"
                    style={{ width: `${(subStep / TOTAL_STEPS) * 100}%` }}
                  />
                </div>
                <p className="mt-2 text-xs font-semibold text-slate-500">{meta.left}</p>

                {/* Form card */}
                <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/50 sm:p-8">
                  <div className="space-y-5">
                    {subStep === 1 && (
                      <>
                        <Field id="seller-name" label="Your name" icon={<Icons.User />} valid={formData.fullName.trim().length >= 2}>
                          <input id="seller-name" autoComplete="name" value={formData.fullName} onChange={(e) => updateField("fullName", e.target.value)} className={inputClass} placeholder="Your full name" />
                        </Field>
                        <Field id="seller-shop" label="Shop name" icon={<Icons.Store />} valid={formData.businessName.trim().length >= 2}>
                          <input id="seller-shop" autoComplete="organization" value={formData.businessName} onChange={(e) => updateField("businessName", e.target.value)} className={inputClass} placeholder="Your business name" />
                        </Field>
                      </>
                    )}

                    {subStep === 2 && (
                      <>
                        <Field id="seller-phone" label="Phone number" icon={<Icons.Message />} valid={formData.phone.trim().length >= 7}>
                          <input id="seller-phone" type="tel" inputMode="tel" autoComplete="tel" value={formData.phone} onChange={(e) => updateField("phone", e.target.value)} className={inputClass} placeholder="Phone number" />
                        </Field>
                        <Field id="seller-email" label="Email address" icon={<MailIcon size={20} />} valid={isValidEmail(formData.email)}>
                          <input id="seller-email" type="email" autoComplete="email" value={formData.email} onChange={(e) => updateField("email", e.target.value)} className={inputClass} placeholder="you@example.com" />
                        </Field>
                      </>
                    )}

                    {subStep === 3 && (
                      <>
                        <Field id="seller-location" label="Town or city" icon={<PinIcon size={20} />}>
                          <select id="seller-location" value={formData.location} onChange={(e) => updateField("location", e.target.value)} className={inputClass}>
                            <option value="">Choose location</option>
                            {LOCATIONS.map((location) => <option key={location}>{location}</option>)}
                          </select>
                        </Field>

                        <div>
                          <p className="mb-2 text-sm font-extrabold text-[#12161C]">What do you sell?</p>
                          <div className="flex flex-wrap gap-2">
                            {CATEGORIES.map((category) => {
                              const on = formData.categories.includes(category);
                              return (
                                <button
                                  type="button"
                                  key={category}
                                  onClick={() => toggleCategory(category)}
                                  aria-pressed={on}
                                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 px-3.5 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#5B21B6]/20 ${
                                    on ? "border-[#5B21B6] bg-[#F3EFFF] text-[#4C1D95]" : "border-[#E4DFF0] bg-white text-slate-700 hover:border-[#C9BEE8]"
                                  }`}
                                >
                                  <span aria-hidden>{CATEGORY_EMOJI[category]}</span>
                                  {category}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}

                    {subStep === 4 && (
                      <div className="flex items-start gap-3 rounded-2xl bg-[#F7F5FD] p-4 ring-1 ring-[#E4DFF0]">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0088cc] text-white"><TelegramIcon size={18} /></span>
                        <p className="text-sm leading-6 text-slate-700">
                          Connect Telegram later from your seller dashboard. You can continue now.
                        </p>
                      </div>
                    )}

                    {subStep === 5 && (
                      <>
                        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#F3EFFF] p-1" role="group" aria-label="Sign-in method">
                          {(["google", "email"] as const).map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setCredentialMethod(m)}
                              aria-pressed={credentialMethod === m}
                              className={`h-11 rounded-xl text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#5B21B6]/20 ${
                                credentialMethod === m ? "bg-white text-[#4C1D95] shadow-sm" : "text-slate-600 hover:text-[#4C1D95]"
                              }`}
                            >
                              {m === "google" ? "Google" : "Email"}
                            </button>
                          ))}
                        </div>

                        {credentialMethod === "google" ? (
                          <div className="flex justify-center py-1">
                            <GoogleButton onCredential={(credential) => setGoogleCredential(credential)} />
                          </div>
                        ) : (
                          <>
                            <Field id="seller-signup-name" label="Your name" icon={<Icons.User />} valid={formData.fullName.trim().length >= 2}>
                              <input
                                id="seller-signup-name"
                                autoComplete="name"
                                value={formData.fullName}
                                onChange={(e) => updateField("fullName", e.target.value)}
                                className={inputClass}
                                placeholder="Your full name"
                              />
                            </Field>

                            <Field id="seller-signup-email" label="Email address" icon={<MailIcon size={20} />} valid={isValidEmail(formData.email)}>
                              <input
                                id="seller-signup-email"
                                type="email"
                                autoComplete="email"
                                value={formData.email}
                                onChange={(e) => updateField("email", e.target.value)}
                                className={inputClass}
                                placeholder="you@example.com"
                              />
                            </Field>

                            <Field id="seller-password" label="Password" icon={<Icons.Shield />}>
                              <input
                                id="seller-password"
                                type={showPassword ? "text" : "password"}
                                autoComplete="new-password"
                                value={formData.password}
                                onChange={(e) => updateField("password", e.target.value)}
                                className={inputClass}
                                placeholder="At least 8 characters"
                              />
                              <button
                                type="button"
                               
                                aria-pressed={showPassword}
                                className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:text-[#5B21B6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B21B6]"
                              >
                                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                              </button>
                            </Field>

                            {formData.password && (
                              <div className="-mt-2">
                                <div className="flex gap-1.5" aria-hidden>
                                  {[1, 2, 3, 4].map((n) => (
                                    <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= passwordScore ? passwordColor : "bg-slate-200"}`} />
                                  ))}
                                </div>
                                <p className="mt-1.5 text-xs font-semibold text-slate-500">Password strength: {passwordLabel}</p>
                              </div>
                            )}

                            <Field id="seller-confirm-password" label="Confirm password" icon={<Icons.Shield />} valid={confirmPassword.length >= 8 && confirmPassword === formData.password}>
                              <input
                                id="seller-confirm-password"
                                type={showPassword ? "text" : "password"}
                                autoComplete="new-password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className={inputClass}
                                placeholder="Repeat your password"
                              />
                            </Field>
                          </>
                        )}
                      </>
                    )}

                    {error && (
                      <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>
                    )}

                    {/* Actions: Continue is the big target, Back stays small */}
                    <div className="flex items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={goBack}
                        disabled={subStep === 1}
                        className="h-12 shrink-0 rounded-xl border-2 border-[#E4DFF0] bg-white px-5 text-sm font-bold text-slate-700 transition-colors hover:border-[#C9BEE8] disabled:cursor-not-allowed disabled:opacity-40 sm:h-14 sm:px-7 sm:text-base"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={handleSubStepNext}
                        disabled={isSubmitting}
                        className={`${primaryBtn} h-12 flex-1 text-base focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#5B21B6]/30 disabled:opacity-60 sm:h-14 sm:text-lg`}
                      >
                        {isSubmitting ? (<><Spinner /> Creating account…</>) : subStep === TOTAL_STEPS ? "Create account" : "Continue"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* LANDING */}
      {!showIntro && step === 0 && (
        <div className="pt-[76px]">

          <BrandMarquee />

          <PaymentMarquee />

          <Onboarding/>

          <section className="bg-[#F3EFFF] py-16 sm:py-20 lg:py-28 overflow-hidden">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-20 items-center">
              <FadeIn from="left">
                <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[.25em] text-[#5B21B6]">Meet RIRI.ai</p>
                <h2 className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-.04em] leading-[1.02]" style={{ fontFamily: "'DM Sans', sans-serif" }}>Your AI<br />selling assistant.</h2>
                <p className="mt-5 text-lg text-slate-500 leading-relaxed max-w-xl">No complicated listing forms. Send your product and let RIRI help transform it into a professional Koombo listing.</p>
                <button type="button" onClick={handleStart} className={`${primaryBtn} mt-7 px-6 py-4`}>Become a seller <Icons.ArrowUpRight /></button>
              </FadeIn>

              <FadeIn from="right" delay={150}>
                <div className="rounded-[28px] border border-violet-200 bg-white p-5 shadow-[0_25px_65px_-35px_rgba(91,33,182,0.4)] sm:p-7">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-[#5B21B6]">
                      <Icons.User />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600">Seller</p>
                      <h3 className="text-xl font-extrabold text-slate-900">Seller workspace</h3>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600">Create your seller account once and continue straight to your dashboard and product listings.</p>
                  <button type="button" onClick={handleStart} className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800">Create seller account</button>
                </div>
              </FadeIn>
            </div>
          </section>

          <section className="bg-white py-16 sm:py-20 lg:py-28">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <FadeIn className="text-center">
                <p className="text-xs font-extrabold uppercase tracking-[.25em] text-[#5B21B6]">Simple setup</p>
                <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">Start selling in a few steps.</h2>
              </FadeIn>
              <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { n: "01", t: "Create your seller profile", d: "Tell us who you are and what you sell.", I: Icons.User },
                  { n: "02", t: "Connect your channel", d: "Connect Telegram and continue your seller workflow.", I: Icons.Message },
                  { n: "03", t: "Send your product", d: "Share a product photo, video and simple description.", I: Icons.Camera },
                  { n: "04", t: "Go live", d: "RIRI helps prepare your listing for Koombo.", I: Icons.Store },
                ].map((it, i) => (
                  <FadeIn key={it.n} delay={i * 100}>
                    <div className="h-full rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 hover:-translate-y-1.5 hover:border-[#5B21B6]/30 hover:shadow-xl hover:shadow-slate-200/40 transition-all">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-[#F3EFFF] text-[#5B21B6] flex items-center justify-center"><it.I /></div>
                        <span className="text-sm font-extrabold text-slate-300">{it.n}</span>
                      </div>
                      <h3 className="mt-6 text-lg font-extrabold">{it.t}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-500">{it.d}</p>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden bg-[#5B21B6] py-16 sm:py-20 lg:py-24">
            <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-white/10" />
            <div className="absolute -left-20 -bottom-28 w-80 h-80 rounded-full bg-black/10" />
            <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
              <FadeIn>
                <p className="text-sm font-bold uppercase tracking-[.25em] text-white/70">Your next sale starts here</p>
                <h2 className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>Ready to turn your hustle into income?</h2>
                <p className="mt-5 text-lg text-white/75 max-w-2xl mx-auto">Create your seller profile and start building your presence on Koombo.</p>
                <button type="button" onClick={handleStart} className="mt-8 inline-flex items-center gap-2 bg-white text-[#5B21B6] hover:bg-[#F3EFFF] px-7 sm:px-9 py-4 sm:py-5 rounded-2xl font-extrabold shadow-lg transition hover:-translate-y-0.5">
                  Create your seller profile <Icons.ArrowUpRight />
                </button>
              </FadeIn>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}