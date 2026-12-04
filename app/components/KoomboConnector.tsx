'use client';

import React, { useEffect, useRef, useState } from 'react';

const ACCENT = '#5B21B6';
const DEEP = '#35106F';

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

function useReducedMotion() {
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);

  return reduce;
}

function useInView<T extends Element>({
  threshold = 0.2,
  once = true,
  rootMargin = '0px',
}: { threshold?: number; once?: boolean; rootMargin?: string } = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;

    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [threshold, once, rootMargin]);

  return { ref, inView };
}

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

const ico = {
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

function Arrow({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" {...ico} strokeWidth={2.4} />
    </svg>
  );
}

const IconLink = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"
      {...ico}
    />
  </svg>
);

const IconCoin = ({ className = 'h-5 w-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9" {...ico} />
    <path
      d="M12 7v10M9.5 9.5c0-1 1-2 2.5-2s2.5 1 2.5 2-1 2-2.5 2-2.5 1-2.5 2 1 2 2.5 2 2.5-1 2.5-2"
      {...ico}
    />
  </svg>
);

const IconCheck = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="m5 12.5 4.5 4.5L19 7.5" {...ico} strokeWidth={2.8} />
  </svg>
);

function CtaButton({
  onClick,
  tone = 'purple',
  className = '',
}: {
  onClick: () => void;
  tone?: 'purple' | 'white';
  className?: string;
}) {
  const t =
    tone === 'purple'
      ? {
          base: 'bg-[#5B21B6] text-white shadow-[0_18px_34px_-14px_rgba(91,33,182,0.7)]',
          sweep: 'bg-[#35106F]',
          bubble: 'bg-white text-[#5B21B6]',
          label: '',
        }
      : {
          base: 'bg-white text-[#18181B]',
          sweep: 'bg-[#5B21B6]',
          bubble: 'bg-[#5B21B6] text-white group-hover:bg-white group-hover:text-[#5B21B6]',
          label: 'group-hover:text-white',
        };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative inline-flex h-14 w-full max-w-[340px] items-center justify-between gap-4 overflow-hidden rounded-full pl-7 pr-2 text-[1rem] font-semibold outline-none transition-transform duration-300 focus-visible:ring-4 focus-visible:ring-[#C4B5FD] active:scale-[.97] sm:w-auto sm:max-w-none sm:justify-center ${t.base} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-x-100 ${t.sweep}`}
      />
      <span className={`relative z-10 transition-colors duration-300 ${t.label}`}>
        Become a Connector
      </span>
      <span
        className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-300 group-hover:-rotate-45 ${t.bubble}`}
      >
        <Arrow className="h-4 w-4" />
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Live demo state (drives the phone + floating chips)                 */
/* ------------------------------------------------------------------ */

type Sale = { id: number; item: string; amount: number };

const BASE_TOTAL = 245;

const SEED: Sale[] = [
  { id: -1, item: 'Shea body butter', amount: 18.5 },
  { id: -2, item: 'Ankara tote bag', amount: 30 },
  { id: -3, item: 'Air runner sneakers', amount: 45 },
];

const NEXT_SALES = [
  { item: 'Air runner sneakers', amount: 45 },
  { item: 'Kente print shirt', amount: 35 },
  { item: 'Wireless earbuds', amount: 60 },
  { item: 'Ankara tote bag', amount: 30 },
  { item: 'Shea body butter', amount: 18.5 },
];

function useDemo(run: boolean, reduce: boolean) {
  const [copied, setCopied] = useState(false);
  const [feed, setFeed] = useState<Sale[]>(SEED);
  const [total, setTotal] = useState(BASE_TOTAL);
  const [toast, setToast] = useState<Sale | null>(null);
  const [ripple, setRipple] = useState(0);
  const mem = useRef({ i: 0, id: 0, total: BASE_TOTAL });

  useEffect(() => {
    if (!run || reduce) return;

    let alive = true;
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

    (async () => {
      await wait(1500);

      while (alive) {
        // 1. link gets copied and shared
        setCopied(true);
        setRipple((n) => n + 1);
        await wait(1400);
        if (!alive) break;
        setCopied(false);
        await wait(800);
        if (!alive) break;

        // 2. a sale comes in
        const m = mem.current;
        const base = NEXT_SALES[m.i % NEXT_SALES.length];
        if (m.i % NEXT_SALES.length === 0) m.total = BASE_TOTAL;
        m.i += 1;
        m.id += 1;
        m.total += base.amount;

        const sale: Sale = { id: m.id, ...base };
        setFeed((f) => [sale, ...f].slice(0, 3));
        setTotal(m.total);
        setToast(sale);

        await wait(2800);
        if (!alive) break;
        setToast(null);
        await wait(1500);
      }
    })();

    return () => {
      alive = false;
    };
  }, [run, reduce]);

  return { copied, feed, total, toast, ripple };
}

function Money({ value, reduce }: { value: number; reduce: boolean }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);

  useEffect(() => {
    if (reduce) {
      from.current = value;
      setShown(value);
      return;
    }

    const start = from.current;
    const t0 = performance.now();
    const dur = 900;
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      const v = start + (value - start) * e;
      from.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduce]);

  return <>{shown.toFixed(2)}</>;
}

/* ------------------------------------------------------------------ */
/* Phone                                                               */
/* ------------------------------------------------------------------ */

const BARS = [34, 48, 40, 62, 52, 70];
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function PhoneBody({
  demo,
  reduce,
}: {
  demo: ReturnType<typeof useDemo>;
  reduce: boolean;
}) {
  const { copied, feed, total, toast } = demo;
  const gain = clamp((total - BASE_TOTAL) / 190);
  const lastBar = 46 + gain * 54;

  return (
    <div
      aria-hidden="true"
      className="relative h-[570px] w-[280px] rounded-[46px] bg-[#101014] p-[7px] shadow-[0_40px_60px_-24px_rgba(24,24,27,0.6),inset_0_0_0_1.5px_#3F3F46]"
    >
      <span className="absolute -left-[3px] top-[110px] h-[28px] w-[3px] rounded-l bg-[#27272A]" />
      <span className="absolute -left-[3px] top-[156px] h-[52px] w-[3px] rounded-l bg-[#27272A]" />
      <span className="absolute -left-[3px] top-[218px] h-[52px] w-[3px] rounded-l bg-[#27272A]" />
      <span className="absolute -right-[3px] top-[170px] h-[82px] w-[3px] rounded-r bg-[#27272A]" />

      <div className="relative h-full w-full overflow-hidden rounded-[39px] bg-[#FAFAFA] px-4 pt-3 text-[#18181B]">
        {/* island */}
        <span className="absolute left-1/2 top-[10px] z-30 h-[22px] w-[80px] -translate-x-1/2 rounded-full bg-[#101014]" />

        {/* status bar */}
        <div className="flex h-[22px] items-center justify-between px-2 text-[11px] font-semibold">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <svg width="16" height="10" viewBox="0 0 16 10" fill="currentColor">
              <rect x="0" y="6" width="3" height="4" rx="0.8" />
              <rect x="4.3" y="4" width="3" height="6" rx="0.8" />
              <rect x="8.6" y="2" width="3" height="8" rx="0.8" />
              <rect x="12.9" y="0" width="3" height="10" rx="0.8" />
            </svg>
            <svg width="22" height="10" viewBox="0 0 22 10" fill="none">
              <rect x="0.5" y="0.5" width="18" height="9" rx="2.5" stroke="currentColor" opacity="0.5" />
              <rect x="2" y="2" width="13" height="6" rx="1.5" fill="currentColor" />
              <rect x="19.5" y="3.2" width="1.8" height="3.6" rx="0.9" fill="currentColor" opacity="0.5" />
            </svg>
          </span>
        </div>

        {/* app bar */}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[18px] font-extrabold tracking-[-0.03em] text-[#5B21B6]">koombo</span>
          <span className="rounded-full bg-[#EDE9FE] px-2.5 py-1 text-[10px] font-bold text-[#5B21B6]">
            Connector
          </span>
        </div>

        {/* earnings */}
        <div className="mt-3 rounded-[20px] bg-[#5B21B6] p-4 text-white">
          <p className="text-[11px] font-semibold text-white/70">Earned this week</p>
          <p className="mt-1 text-[30px] font-extrabold leading-none tracking-[-0.03em] tabular-nums">
            GH₵ <Money value={total} reduce={reduce} />
          </p>

          <div className="mt-4 flex h-[50px] items-end gap-1.5">
            {BARS.map((h, i) => (
              <span
                key={i}
                className="kc-bar flex-1 rounded-[3px] bg-white/35"
                style={{ height: `${h}%`, animationDelay: `${0.7 + i * 0.07}s` }}
              />
            ))}
            <span
              className="flex-1 rounded-[3px] bg-white transition-[height] duration-700 ease-[cubic-bezier(.16,1,.3,1)]"
              style={{ height: `${lastBar}%` }}
            />
          </div>

          <div className="mt-1.5 flex text-[9px] font-semibold text-white/60">
            {DAYS.map((d, i) => (
              <span key={i} className="flex-1 text-center">
                {d}
              </span>
            ))}
          </div>
        </div>

        {/* link */}
        <div className="mt-3 rounded-2xl border border-[#E4E4E7] bg-white p-3">
          <p className="text-[10px] font-semibold text-[#71717A]">Your link</p>
          <div className="mt-1.5 flex items-center gap-2">
            <IconLink className="h-[14px] w-[14px] shrink-0 text-[#5B21B6]" />
            <span className="min-w-0 flex-1 truncate text-[12px] font-semibold">koombo.app/c/your-name</span>
            <span
              className={`flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold text-white transition-colors duration-300 ${
                copied ? 'bg-[#16A34A]' : 'bg-[#5B21B6]'
              }`}
            >
              {copied ? (
                <>
                  <IconCheck className="h-3 w-3" /> Copied
                </>
              ) : (
                'Copy'
              )}
            </span>
          </div>
        </div>

        {/* sales */}
        <p className="mt-4 text-[10px] font-semibold text-[#71717A]">Recent sales</p>
        <ul className="mt-1.5">
          {feed.map((x) => (
            <li key={x.id} className={x.id > 0 ? 'kc-row overflow-hidden' : 'overflow-hidden'}>
              <div className="mb-2 flex items-center justify-between rounded-xl bg-white px-3 py-2.5 ring-1 ring-[#E4E4E7]">
                <span className="truncate text-[12px] font-semibold">{x.item}</span>
                <span className="shrink-0 pl-2 text-[12px] font-bold tabular-nums text-[#16A34A]">
                  + GH₵ {x.amount.toFixed(2)}
                </span>
              </div>
            </li>
          ))}
        </ul>

        {/* toast */}
        {toast && (
          <div
            key={toast.id}
            className="kc-toast absolute inset-x-3 top-[40px] z-20 flex items-center gap-3 rounded-2xl bg-[#18181B] p-3 text-white shadow-[0_16px_30px_-12px_rgba(0,0,0,0.6)]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#16A34A]">
              <IconCoin className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-bold leading-tight">New sale</p>
              <p className="truncate text-[11px] text-white/60">{toast.item}</p>
            </div>
            <span className="shrink-0 text-[12px] font-bold tabular-nums text-[#4ADE80]">
              + GH₵ {toast.amount.toFixed(2)}
            </span>
          </div>
        )}

        {/* home indicator */}
        <span className="absolute bottom-[8px] left-1/2 h-[4px] w-[96px] -translate-x-1/2 rounded-full bg-[#18181B]/80" />
      </div>

      {/* glass glare */}
      <span className="pointer-events-none absolute inset-0 rounded-[46px] bg-[linear-gradient(115deg,rgba(255,255,255,0.1)_0%,transparent_32%)]" />
    </div>
  );
}

function HeroStage({ reduce }: { reduce: boolean }) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.25, once: false });
  const demo = useDemo(inView, reduce);
  const tiltRef = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse' || !tiltRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    tiltRef.current.style.transform = `perspective(1100px) rotateY(${x * 12}deg) rotateX(${-y * 8}deg)`;
  };

  const onLeave = () => {
    if (tiltRef.current) tiltRef.current.style.transform = '';
  };

  const latest = demo.feed[0];

  return (
    <div
      ref={ref}
      role="img"
      aria-label="The Koombo connector app showing a personal share link, weekly earnings and recent sales"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="kc-rise relative mx-auto flex w-full max-w-[560px] items-center justify-center overflow-hidden rounded-[32px] border border-[#DDD6FE] bg-white py-8 sm:rounded-[40px] sm:py-12"
      style={{ animationDelay: '.45s' }}
    >
      {/* spreading rings: every copied link sends a ripple outward */}
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2">
        <span className="absolute inset-[18%] rounded-full border border-[#E9E1FB]" />
        <span className="absolute inset-[3%] rounded-full border border-[#E9E1FB]" />
        {demo.ripple > 0 &&
          [0, 0.35, 0.7].map((d) => (
            <span
              key={`${demo.ripple}-${d}`}
              className="kc-ring absolute inset-0 rounded-full border-2 border-[#7C3AED]"
              style={{ animationDelay: `${d}s` }}
            />
          ))}
      </div>

      {/* chips */}
      <div
        aria-hidden="true"
        className={`absolute left-[4%] top-[14%] z-10 hidden transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] sm:block ${
          demo.copied ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2 scale-95 opacity-0'
        }`}
      >
        <div className="flex items-center gap-3 rounded-2xl bg-white px-3.5 py-3 shadow-[0_16px_32px_-14px_rgba(24,24,27,0.35)] ring-1 ring-[#E4E4E7]">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EDE9FE] text-[#5B21B6]">
            <IconCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[13px] font-semibold leading-tight text-[#18181B]">Link copied</p>
            <p className="text-[12px] font-medium text-[#71717A]">Ready to share</p>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="absolute bottom-[14%] right-[4%] z-10 hidden sm:block">
        <div
          key={latest.id}
          className={`${latest.id > 0 ? 'kc-pop' : ''} flex items-center gap-3 rounded-2xl bg-white px-3.5 py-3 shadow-[0_16px_32px_-14px_rgba(24,24,27,0.35)] ring-1 ring-[#E4E4E7]`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-green-600">
            <IconCoin />
          </span>
          <div>
            <p className="text-[13px] font-semibold leading-tight text-[#18181B]">Commission earned</p>
            <p className="text-[12px] font-bold tabular-nums text-green-600">
              + GH₵ {latest.amount.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* phone */}
      <div className="kc-float relative z-20">
        <div ref={tiltRef} className="transition-transform duration-300 ease-out will-change-transform">
          <div className="kc-phone-wrap relative">
            <div className="kc-phone absolute left-0 top-0">
              <PhoneBody demo={demo} reduce={reduce} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step visuals                                                        */
/* ------------------------------------------------------------------ */

const LINK_TEXT = 'koombo.app/c/your-name';

function StepLinkVisual({ reduce }: { reduce: boolean }) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.6 });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setN(LINK_TEXT.length);
      return;
    }
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setN(i);
      if (i >= LINK_TEXT.length) clearInterval(id);
    }, 55);
    return () => clearInterval(id);
  }, [inView, reduce]);

  return (
    <div ref={ref} className="flex items-center gap-2 rounded-2xl border border-[#E4E4E7] bg-white p-2 pl-4">
      <IconLink className="h-4 w-4 shrink-0 text-[#5B21B6]" />
      <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-[#18181B]">
        {LINK_TEXT.slice(0, n)}
        {n < LINK_TEXT.length && <span className="ml-[1px] inline-block h-4 w-[2px] translate-y-[3px] animate-pulse bg-[#5B21B6]" />}
      </span>
      <span
        className={`shrink-0 rounded-xl px-3.5 py-2 text-[13px] font-bold text-white transition-colors duration-300 ${
          n >= LINK_TEXT.length ? 'bg-[#5B21B6]' : 'bg-[#A78BFA]'
        }`}
      >
        Copy
      </span>
    </div>
  );
}

function StepShareVisual() {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.5 });
  const apps = [
    { l: 'W', c: '#25D366' },
    { l: 'I', c: '#E1306C' },
    { l: 'T', c: '#229ED9' },
  ];

  return (
    <div ref={ref} className="rounded-2xl border border-[#E4E4E7] bg-white p-4">
      <div className="flex flex-wrap items-center gap-2">
        {apps.map((a, i) => (
          <span
            key={a.l}
            style={{ backgroundColor: a.c, transitionDelay: `${i * 110}ms` }}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white transition-all duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] ${
              inView ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
            }`}
          >
            {a.l}
          </span>
        ))}
        <span className="ml-1 text-[12px] font-semibold text-[#71717A]">Pick where to post</span>
      </div>

      <div
        style={{ transitionDelay: '600ms' }}
        className={`ml-auto mt-3 w-fit max-w-[92%] origin-bottom-right rounded-2xl rounded-tr-md bg-[#DCF8C6] px-3.5 py-2.5 text-[13px] leading-5 text-[#18181B] [overflow-wrap:anywhere] transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${
          inView ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-3 scale-90 opacity-0'
        }`}
      >
        Found these on Koombo, take a look: <span className="font-semibold text-[#5B21B6]">{LINK_TEXT}</span>
      </div>
    </div>
  );
}

function StepPaidVisual() {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.5 });

  return (
    <div ref={ref} className="rounded-2xl border border-[#E4E4E7] bg-white p-4">
      <div className="grid grid-cols-7 gap-1.5">
        {DAYS.map((d, i) => (
          <span
            key={i}
            style={{ transitionDelay: `${i * 110}ms` }}
            className={`mx-auto flex aspect-square w-full max-w-8 items-center justify-center rounded-full text-[11px] font-bold transition-all duration-500 ${
              inView ? 'bg-[#5B21B6] text-white' : 'bg-[#F4F4F5] text-[#A1A1AA]'
            }`}
          >
            {d}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#F1F1F3] pt-3">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold text-[#71717A]">Weekly payout</p>
          <p className="text-[20px] font-extrabold tracking-[-0.02em] text-[#18181B] tabular-nums">GH₵ 245.00</p>
        </div>
        <span
          style={{ transitionDelay: '950ms' }}
          className={`flex shrink-0 items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1.5 text-[12px] font-bold text-[#15803D] transition-all duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] ${
            inView ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
          }`}
        >
          <IconCheck className="h-3.5 w-3.5" /> Paid
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const TRUST = ['No inventory', 'No upfront costs', 'Paid every week'];

const STEPS = [
  {
    title: 'Get your unique link',
    body: 'Sign up in seconds and get a personalised link to start sharing.',
  },
  {
    title: 'Share with your people',
    body: 'Post products you love on WhatsApp, Instagram, or anywhere your community hangs out.',
  },
  {
    title: 'Get paid weekly',
    body: 'Earn a commission on every successful sale. Money hits your account every week, no questions asked.',
  },
];

export default function KoomboConnector({
  onBack,
  onRegisterClick,
}: {
  onBack?: () => void;
  onRegisterClick?: () => void;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let raf = 0;

    const update = () => {
      raf = 0;

      const vh = window.innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      root.style.setProperty('--pg', String(clamp(window.scrollY / max)));

      const steps = stepsRef.current;
      const first = dotRefs.current[0];
      const last = dotRefs.current[STEPS.length - 1];

      if (steps && first && last) {
        const anchor = vh * 0.62;
        const top0 = first.getBoundingClientRect().top;
        const topN = last.getBoundingClientRect().top;
        const h = Math.max(1, topN - top0);

        steps.style.setProperty('--track-h', `${h}px`);
        steps.style.setProperty('--line', String(reduce ? 1 : clamp((anchor - top0) / h)));

        let n = 0;
        dotRefs.current.forEach((d) => {
          if (d && d.getBoundingClientRect().top < anchor + 40) n += 1;
        });
        setActive((p) => (p === n ? p : n));
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduce]);

  const handleRegister = () => {
    if (onRegisterClick) {
      onRegisterClick();
      return;
    }
    window.location.assign('/lister/connectors/signup');
  };

  const cta = useInView<HTMLDivElement>({ threshold: 0.2 });

  return (
    <section
      ref={rootRef}
      id="connector"
      className="relative w-full overflow-x-hidden bg-[#F3EDFC] text-[#27272A] antialiased md:min-h-screen"
      style={
        {
          fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
          textRendering: 'optimizeLegibility',
          WebkitFontSmoothing: 'antialiased',
          WebkitTapHighlightColor: 'transparent',
          '--pg': 0,
        } as React.CSSProperties
      }
    >
      <style>{`
        @keyframes kc-rise { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
        @keyframes kc-line { from { transform: translateY(110%); } to { transform: none; } }
        @keyframes kc-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -8px; } }
        @keyframes kc-bar { from { transform: scaleY(.08); } to { transform: scaleY(1); } }
        @keyframes kc-ring { from { transform: scale(.35); opacity: .6; } to { transform: scale(1.25); opacity: 0; } }
        @keyframes kc-pop { 0% { transform: scale(.7); opacity: 0; } 60% { transform: scale(1.05); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes kc-row { from { opacity: 0; max-height: 0; transform: scale(.96); } to { opacity: 1; max-height: 64px; transform: none; } }
        @keyframes kc-toast {
          0% { transform: translateY(-140%); opacity: 0; }
          10% { transform: translateY(0); opacity: 1; }
          86% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-140%); opacity: 0; }
        }
        @keyframes kc-spread { from { transform: scale(.3); opacity: .5; } to { transform: scale(1); opacity: 0; } }

        .kc-rise { animation: kc-rise .9s cubic-bezier(.16,1,.3,1) both; }
        .kc-line { animation: kc-line 1s cubic-bezier(.16,1,.3,1) both; }
        .kc-float { animation: kc-float 6s ease-in-out infinite; }
        .kc-bar { transform-origin: bottom; animation: kc-bar .9s cubic-bezier(.16,1,.3,1) both; }
        .kc-ring { animation: kc-ring 2.2s cubic-bezier(.16,1,.3,1) both; }
        .kc-pop { animation: kc-pop .55s cubic-bezier(.34,1.56,.64,1) both; }
        .kc-row { animation: kc-row .6s cubic-bezier(.16,1,.3,1) both; }
        .kc-toast { animation: kc-toast 2.8s cubic-bezier(.16,1,.3,1) both; }
        .kc-spread { opacity: .12; animation: kc-spread 4.2s cubic-bezier(.2,.6,.3,1) infinite; }

        .kc-phone-wrap { --s: .84; width: calc(280px * var(--s)); height: calc(570px * var(--s)); }
        .kc-phone { width: 280px; height: 570px; transform: scale(var(--s)); transform-origin: 0 0; }
        @media (min-width: 400px) { .kc-phone-wrap { --s: .92; } }
        @media (min-width: 640px) { .kc-phone-wrap { --s: 1; } }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation: none !important;
            transition-duration: .01ms !important;
            transition-delay: 0ms !important;
          }
        }
      `}</style>

      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="absolute left-3 top-[max(0.75rem,env(safe-area-inset-top))] z-50 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-md transition active:scale-90 sm:left-8 sm:top-6"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      )}

      {/* scroll progress */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 hidden h-1 md:block" aria-hidden="true">
        <div className="h-full origin-left bg-[#6D28D9]" style={{ transform: 'scaleX(var(--pg, 0))' }} />
      </div>

      <div
        className={`relative mx-auto flex w-full max-w-[1280px] flex-col px-4 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20 ${
          onBack ? 'pt-[4.75rem]' : 'pt-10'
        }`}
        style={{ paddingBottom: 'max(3.5rem, calc(env(safe-area-inset-bottom) + 2rem))' }}
      >
        {/* ------------------------------ HERO ------------------------------ */}
        <div className="grid items-center gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-8">
          <div className="min-w-0 text-left">
            {/* header badge */}
            <div
              className="kc-rise inline-flex max-w-full items-center gap-2 rounded-[22px] sm:rounded-full border border-[#DDD6FE] bg-white p-[3px] pr-3 shadow-[0_10px_24px_-14px_rgba(91,33,182,0.5)] min-[400px]:gap-2.5 min-[400px]:pr-3.5 sm:gap-3 sm:p-1.5 sm:pr-5"
              style={{ animationDelay: '.05s' }}
            >
              <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#5B21B6] px-2.5 py-1 text-[11px] font-semibold leading-none text-white min-[400px]:text-[12px] sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-[13px]">
                <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/70" />
                  <span className="relative inline-flex h-full w-full rounded-full bg-white" />
                </span>
                New
              </span>

              <span className="min-w-0 whitespace-normal py-0.5 text-[clamp(11px,3.4vw,13px)] font-extrabold leading-[1.25] tracking-[-0.015em] text-[#18181B] [overflow-wrap:anywhere] sm:py-0 sm:text-[15px]">
                Introducing <span className="font-black text-[#5B21B6]">Koombo Connectors</span>
              </span>
            </div>

            <h1 className="mt-5 break-words text-[clamp(1.5rem,7.4vw,2.4rem)] font-extrabold leading-[1.1] tracking-[-0.04em] text-[#18181B] sm:mt-6 sm:text-[clamp(2.6rem,4.6vw,4rem)] sm:leading-[1.06] sm:tracking-[-0.045em]">
              <span className="block overflow-hidden pb-[0.1em]">
                <span className="kc-line block" style={{ animationDelay: '.15s' }}>
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.1em]">
                <span className="kc-line block text-[#5B21B6]" style={{ animationDelay: '.27s' }}>
                </span>
              </span>
            </h1>

            <p
              className="kc-rise mt-5 max-w-[32rem] text-[0.98rem] leading-[1.7] text-[#52525B] sm:mt-6 sm:text-[1.0625rem]"
              style={{ animationDelay: '.4s' }}
            >
              Turn your network into income. Get your unique link, share products with friends and
              followers, and earn a commission on every purchase.
            </p>

            <ul
              className="kc-rise mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-semibold text-[#52525B] sm:text-[14px]"
              style={{ animationDelay: '.5s' }}
            >
              {TRUST.map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#5B21B6] ring-1 ring-[#DDD6FE]">
                    <IconCheck className="h-3 w-3" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <HeroStage reduce={reduce} />
        </div>

        {/* ------------------------- HOW IT WORKS --------------------------- */}
        <div className="mt-16 grid items-start gap-10 sm:mt-24 lg:mt-32 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <p className="text-[13px] font-semibold text-[#5B21B6] sm:text-[14px]">How it actually works</p>
            <h2 className="mt-2 text-[1.75rem] font-extrabold leading-[1.1] tracking-[-0.035em] text-[#18181B] sm:text-[clamp(2rem,3.4vw,2.9rem)]">
              Get started in minutes
            </h2>
            <p className="mt-3 max-w-[26rem] text-[0.98rem] leading-[1.7] text-[#52525B]">
              Three steps from sign-up to your first payout. Scroll through to see what it looks like.
            </p>
          </div>

          <div ref={stepsRef} className="relative min-w-0" style={{ '--line': 0, '--track-h': '0px' } as React.CSSProperties}>
            <div aria-hidden="true" className="absolute left-[19px] top-5 w-[2px] rounded-full bg-[#E4E4E7]" style={{ height: 'var(--track-h)' }} />
            <div
              aria-hidden="true"
              className="absolute left-[19px] top-5 w-[2px] origin-top rounded-full bg-[#6D28D9]"
              style={{ height: 'var(--track-h)', transform: 'scaleY(var(--line, 0))' }}
            />

            <ol className="relative">
              {STEPS.map((s, i) => {
                const on = active > i;
                return (
                  <li key={s.title} className="relative min-w-0 pb-12 pl-14 last:pb-0 sm:pl-16">
                    <span
                      ref={(el) => {
                        dotRefs.current[i] = el;
                      }}
                      className={`absolute left-0 top-0 z-10 flex h-10 w-10 items-center justify-center rounded-full text-[15px] font-bold ring-4 ring-[#F3EDFC] transition-all duration-500 ${
                        on
                          ? 'scale-100 bg-[#6D28D9] text-white shadow-[0_10px_24px_-8px_rgba(91,33,182,0.6)]'
                          : 'scale-90 border-2 border-[#DDD6FE] bg-white text-[#A1A1AA]'
                      }`}
                    >
                      {i + 1}
                    </span>

                    <div
                      className={`transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)] ${
                        on ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-40'
                      }`}
                    >
                      <h3 className="pt-1.5 text-[1.2rem] font-bold leading-tight tracking-[-0.02em] text-[#18181B] sm:text-[1.35rem]">
                        {s.title}
                      </h3>
                      <p className="mt-1.5 max-w-[32rem] text-[0.95rem] leading-[1.65] text-[#52525B]">{s.body}</p>

                      <div className="mt-5 max-w-[26rem]">
                        {i === 0 && <StepLinkVisual reduce={reduce} />}
                        {i === 1 && <StepShareVisual />}
                        {i === 2 && <StepPaidVisual />}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* --------------------------- CLOSING CTA -------------------------- */}
        <div
          ref={cta.ref}
          className={`relative mt-16 overflow-hidden rounded-[28px] bg-[#18181B] px-5 py-12 text-center text-white transition-all duration-1000 ease-[cubic-bezier(.16,1,.3,1)] sm:mt-24 sm:rounded-[36px] sm:px-10 sm:py-20 lg:mt-32 lg:py-24 ${
            cta.inView ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-8 scale-[.97] opacity-0'
          }`}
        >
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 sm:h-[760px] sm:w-[760px]">
            {[0, 1.4, 2.8].map((d) => (
              <span
                key={d}
                className="kc-spread absolute inset-0 rounded-full border-2 border-[#8B5CF6]"
                style={{ animationDelay: `${d}s` }}
              />
            ))}
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-[720px] flex-col items-center">
            <p className="text-[13px] font-semibold text-[#C4B5FD] sm:text-[14px]">Ready when you are</p>

            <h2 className="mt-3 w-full text-balance text-[1.85rem] font-extrabold leading-[1.1] tracking-[-0.035em] min-[400px]:text-[2.1rem] sm:mt-4 sm:text-[2.9rem] lg:text-[3.5rem]">
              Start earning on every sale today
            </h2>

            <p className="mt-4 max-w-[30rem] text-[0.95rem] leading-[1.65] text-white/65 sm:mt-5 sm:text-[1.0625rem]">
              No stock, no upfront costs. Just your unique link and your people.
            </p>

            <div className="mt-8 flex w-full justify-center sm:mt-10">
              <CtaButton onClick={handleRegister} tone="white" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}