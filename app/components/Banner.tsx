'use client';

import React, { useEffect, useRef, useState } from 'react';

const INK = '#111111';
const WEB_APP_URL = 'https://koombo.app';
const AUTO_MS = 10000;
const FONT = 'var(--font-lufga), ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
/** Desktop scroll-driven cards need a wide and tall enough screen to stay pinned. */
const SCROLL_MQ = '(min-width: 1280px) and (min-height: 800px)';
/** Scroll distance (in viewport heights) for each card change. */
const SCROLL_STEP_VH = 60;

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

function useMediaQuery(query: string) {
  const [match, setMatch] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatch(mq.matches);
    const on = () => setMatch(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, [query]);

  return match;
}

function useInView<T extends Element>({
  threshold = 0.15,
  once = true,
}: { threshold?: number; once?: boolean } = {}) {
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
      { threshold }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [threshold, once]);

  return { ref, inView };
}

/** Steps through `durations` (ms each) in a loop while `run` is true. */
function useStages(durations: number[], run: boolean, reduce: boolean, finalStage: number) {
  const [stage, setStage] = useState(reduce ? finalStage : 0);

  useEffect(() => {
    if (reduce) {
      setStage(finalStage);
      return;
    }
    if (!run) return;

    let i = 0;
    let t: ReturnType<typeof setTimeout>;

    const step = () => {
      setStage(i);
      t = setTimeout(() => {
        i = (i + 1) % durations.length;
        step();
      }, durations[i]);
    };

    step();
    return () => clearTimeout(t);
  }, [run, reduce, durations, finalStage]);

  return stage;
}

/* ------------------------------------------------------------------ */
/* Small icons                                                         */
/* ------------------------------------------------------------------ */

type IconProps = { className?: string };

function Arrow({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PlayIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}

function LinkIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
      <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CrossIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function SparkIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 2.5 14.2 9l6.5 2.2-6.5 2.2L12 20l-2.2-6.6L3.3 11.2 9.8 9 12 2.5Z" />
    </svg>
  );
}

function PlusIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* Flat panel illustrations */

function IconBuyers({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="12" y="5" width="40" height="54" rx="9" fill="#2B1466" />
      <rect x="16" y="11" width="32" height="40" rx="5" fill="#E4DAFB" />
      <path d="M28 24v15l13-7.5z" fill="#5B21B6" />
      <circle cx="22" cy="17" r="3" fill="#EF4444" />
      <rect x="26" y="54" width="12" height="2.5" rx="1.25" fill="#7C5CD6" />
    </svg>
  );
}

function IconSellers({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="12" y="26" width="40" height="28" fill="#7A3E00" />
      <rect x="26" y="35" width="12" height="19" rx="2" fill="#FDEDB5" />
      <rect x="15" y="31" width="8" height="8" rx="1.5" fill="#FDEDB5" />
      <rect x="41" y="31" width="8" height="8" rx="1.5" fill="#FDEDB5" />
      <rect x="7" y="10" width="50" height="17" rx="3.5" fill="#F59E0B" />
      <rect x="15" y="10" width="6" height="17" fill="#FFF7D6" opacity=".7" />
      <rect x="29" y="10" width="6" height="17" fill="#FFF7D6" opacity=".7" />
      <rect x="43" y="10" width="6" height="17" fill="#FFF7D6" opacity=".7" />
    </svg>
  );
}

function IconConnectors({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="4" y="24" width="32" height="17" rx="8.5" fill="none" stroke="#0F766E" strokeWidth="6" transform="rotate(-35 20 32)" />
      <rect x="28" y="30" width="32" height="17" rx="8.5" fill="none" stroke="#0F766E" strokeWidth="6" transform="rotate(-35 44 38)" />
      <circle cx="50" cy="13" r="9" fill="#FBBF24" />
      <circle cx="50" cy="13" r="5" fill="none" stroke="#B45309" strokeWidth="2" />
    </svg>
  );
}

function IconOther({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="8" y="14" width="38" height="34" rx="5" fill="#93B8F5" transform="rotate(-9 27 31)" />
      <rect x="16" y="14" width="40" height="36" rx="5" fill="#1D4ED8" />
      <circle cx="29" cy="26" r="4.5" fill="#DBEAFE" />
      <path d="M16 50v-7l13-12 9 9 6-5 12 12v3z" fill="#93C5FD" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Shared UI                                                           */
/* ------------------------------------------------------------------ */

function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.05 });

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-1000 ease-[cubic-bezier(.16,1,.3,1)] ${
        inView ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

/** Words slide up from behind a mask, one after another. */
function SplitHeading({ segments, run }: { segments: { t: string; c?: string }[]; run: boolean }) {
  let n = 0;

  return (
    <>
      {segments.map((seg, si) => (
        <React.Fragment key={si}>
          {seg.t.split(' ').map((w) => {
            const i = n++;
            return (
              <React.Fragment key={`${si}-${i}`}>
                {/* padding + negative margin keeps descenders (p, g, y) from being clipped by the mask */}
                <span aria-hidden="true" className="-my-[0.14em] inline-block overflow-hidden py-[0.14em] align-bottom">
                  <span
                    className={`inline-block transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] ${seg.c ?? ''}`}
                    style={{
                      transform: run ? 'translateY(0)' : 'translateY(120%)',
                      transitionDelay: `${i * 45}ms`,
                    }}
                  >
                    {w}
                  </span>
                </span>{' '}
              </React.Fragment>
            );
          })}
        </React.Fragment>
      ))}
    </>
  );
}

function Typed({ text, speed = 22, reduce }: { text: string; speed?: number; reduce: boolean }) {
  const [n, setN] = useState(reduce ? text.length : 0);

  useEffect(() => {
    if (reduce) {
      setN(text.length);
      return;
    }
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setN(i);
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, speed, reduce]);

  return (
    <span className="relative block">
      <span className="invisible block" aria-hidden="true">
        {text}
      </span>
      <span className="absolute inset-0 block">
        {text.slice(0, n)}
        {n < text.length && <span className="ml-px inline-block h-[1em] w-[2px] translate-y-[2px] bg-[#111]" />}
      </span>
    </span>
  );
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
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 900);
      const v = start + (value - start) * (1 - Math.pow(1 - p, 3));
      from.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduce]);

  return <>{shown.toFixed(2)}</>;
}

const HARD_BTN =
  'inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border-[3px] border-[#111] px-5 text-sm font-extrabold sm:h-12 sm:px-6 sm:text-[15px] text-[#111] shadow-[4px_4px_0_#111] outline-none transition-all duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#111] focus-visible:ring-4 focus-visible:ring-[#5B21B6]/40 active:translate-x-[4px] active:translate-y-[4px] active:shadow-none';

/* ------------------------------------------------------------------ */
/* Demos                                                               */
/* ------------------------------------------------------------------ */

const STATIC_POINTS = [
  'Photos can be edited, or taken from another store',
  'You cannot check the size or condition',
  'You wait for a reply to a simple question',
];

const LIVE_POINTS = [
  'See the real item, moving, in the seller’s hands',
  'Ask a question and get the answer on screen',
  'Buy from sellers you have watched, not guessed',
];

const CONNECTOR_POINTS = ['No inventory', 'No upfront costs', 'Paid every week'];

function PointList({ items, kind, show }: { items: string[]; kind: 'bad' | 'good'; show: boolean }) {
  return (
    <ul className="mt-5 space-y-3">
      {items.map((t, i) => (
        <li
          key={t}
          style={{ transitionDelay: show ? `${450 + i * 120}ms` : '0ms' }}
          className={`flex items-start gap-3 text-sm font-semibold leading-6 sm:text-[15px] text-[#111] transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)] ${
            show ? 'translate-x-0 opacity-100' : '-translate-x-5 opacity-0'
          }`}
        >
          <span
            className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-[#111] bg-white ${
              kind === 'good' ? 'text-[#0B7285]' : 'text-[#111]/60'
            }`}
          >
            {kind === 'good' ? <CheckIcon className="h-3 w-3" /> : <CrossIcon className="h-3 w-3" />}
          </span>
          <span className="min-w-0">{t}</span>
        </li>
      ))}
    </ul>
  );
}

function DemoFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-[24px] border-[3px] border-[#111] bg-white shadow-[6px_6px_0_#111]">
      {children}
    </div>
  );
}

function StaticCard() {
  return (
    <div className="relative grid aspect-[4/5] min-h-[340px] grid-cols-2 grid-rows-2 gap-1.5 bg-white p-1.5">
      {[0, 1, 2, 3].map((i) => (
        <img key={i} src="/j.jpg" alt="" loading="eager" fetchPriority="high" className="h-full w-full rounded-xl object-cover grayscale" />
      ))}
      <span className="kb-wiggle absolute left-1/2 top-1/2 w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-xl border-[3px] border-[#111] bg-white px-4 py-2 text-center text-sm font-extrabold leading-snug text-[#111] shadow-[3px_3px_0_#111]">
        Is this the real item?
      </span>
    </div>
  );
}

const LIVE_STAGES = [1700, 1500, 1600, 2600, 2400];

function LiveCard({ run, reduce }: { run: boolean; reduce: boolean }) {
  const stage = useStages(LIVE_STAGES, run, reduce, 4);
  const asked = stage >= 1;
  const typing = stage === 2;
  const replied = stage >= 3;
  const bought = stage === 4;

  return (
    <div className="relative aspect-[4/5] min-h-[380px] overflow-hidden bg-[#095C6B]">
      <img
        src="/free.jpg"
        alt="A seller showing a product on a live video feed on Koombo"
        loading="eager"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1800ms] ease-[cubic-bezier(.16,1,.3,1)]"
        style={{ transform: replied ? 'scale(1.16)' : 'scale(1)', transformOrigin: '30% 70%' }}
      />
      <div className="absolute inset-0 bg-linear-to-t from-[#17102B]/85 via-[#17102B]/10 to-[#17102B]/30" />

      <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-[#111]">
          <span className="relative flex h-2.5 w-2.5">
            <span className="kb-ring absolute inset-0 rounded-full bg-red-500" />
            <span className="relative h-2.5 w-2.5 rounded-full bg-red-500" />
          </span>
          Live
        </span>
        <span className="rounded-full bg-black/45 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">1.2k watching</span>
      </div>

      <span
        className={`absolute left-1/2 top-[34%] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center transition-all duration-500 ${
          asked ? 'scale-50 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <span className="kb-ring absolute inset-0 rounded-full bg-white" />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#0B7285] shadow-lg">
          <PlayIcon className="ml-0.5 h-6 w-6" />
        </span>
      </span>

      <div className="absolute inset-x-3 bottom-3 flex flex-col gap-2">
        <p
          className={`max-w-[80%] origin-bottom-left self-start rounded-2xl rounded-bl-md bg-white/25 px-3.5 py-2 text-[13px] font-medium leading-5 text-white backdrop-blur transition-all duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] ${
            asked ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-3 scale-90 opacity-0'
          }`}
        >
          Is size 43 in stock?
        </p>

        <div className="grid self-end">
          <span
            aria-hidden="true"
            className={`col-start-1 row-start-1 flex items-center gap-1 self-end justify-self-end rounded-2xl rounded-br-md bg-white px-4 py-3 transition-all duration-300 ${
              typing ? 'opacity-100' : 'translate-y-1 opacity-0'
            }`}
          >
            {[0, 1, 2].map((d) => (
              <span key={d} className="kb-dot h-1.5 w-1.5 rounded-full bg-[#111]/60" style={{ animationDelay: `${d * 0.15}s` }} />
            ))}
          </span>
          <p
            className={`col-start-1 row-start-1 max-w-[85%] origin-bottom-right justify-self-end rounded-2xl rounded-br-md bg-white px-3.5 py-2 text-[13px] font-semibold leading-5 text-[#111] transition-all duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] ${
              replied ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-3 scale-90 opacity-0'
            }`}
          >
            Yes. Showing you the sole now.
          </p>
        </div>

        <div className="mt-1 flex items-center gap-3 rounded-2xl bg-white/95 p-2.5 text-[#111]">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#0B7285] text-sm font-extrabold text-white">A</span>
          <span className="min-w-0 flex-1">
            <span className="block break-words text-sm font-extrabold leading-tight">Ama’s Kicks</span>
            <span className="block text-xs font-medium text-[#111]/60">Verified seller</span>
          </span>
          <span
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold text-white transition-all duration-500 ${
              bought ? 'scale-105 bg-[#16A34A]' : replied ? 'kb-nudge bg-[#0B7285]' : 'bg-[#0B7285]'
            }`}
          >
            {bought ? (
              <>
                <CheckIcon className="h-3.5 w-3.5" /> Bought
              </>
            ) : (
              'Buy'
            )}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---- Shuri listing demo ---- */

const LISTING_FIELDS = [
  { label: 'Title', value: 'Nike Air Max 90, size 43', at: 1, typed: true },
  { label: 'Category', value: 'Fashion & Style', at: 1, typed: false },
  { label: 'Suggested price', value: 'GH₵ 850', at: 2, typed: false },
  {
    label: 'Description',
    value: 'Barely worn, original box included. Clean sole, no tears. Pickup or delivery available.',
    at: 2,
    typed: true,
  },
];

const STAGE_LABELS = ['Watching your video', 'Shuri is writing', 'Adding the price', 'Published'];
const ACTIVE_STEP = [0, 1, 1, 2];
const SELLER_STAGES = [2200, 2400, 3600, 2600];

const SELLER_STEPS = ['Record a short video', 'Shuri writes the listing', 'Review and publish'];

function ListingDemo({ stage, reduce }: { stage: number; reduce: boolean }) {
  return (
    <div className="text-[#111]">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b-[3px] border-[#111] px-4 py-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#5B21B6] text-white">
          <SparkIcon className={`h-[18px] w-[18px] ${stage === 1 || stage === 2 ? 'kb-spin' : ''}`} />
        </span>
        <div className="min-w-0">
          <p className="text-[15px] font-extrabold leading-tight">New listing</p>
          <p className="text-xs text-[#111]/60">with Shuri</p>
        </div>
        <span
          aria-live="polite"
          className={`ml-auto shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-extrabold transition-colors duration-300 ${
            stage === 3 ? 'bg-[#5B21B6] text-white' : 'bg-[#E4DAFB] text-[#5B21B6]'
          }`}
        >
          {STAGE_LABELS[stage]}
        </span>
      </div>

      <div className="flex items-center gap-3 px-4 pt-4">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#4C1D95]">
          <img src="/j.jpg" alt="" loading="eager" className="h-full w-full object-cover" />
          <span className="absolute inset-0 grid place-items-center bg-black/25 text-white">
            <PlayIcon className="h-4 w-4" />
          </span>
          {stage === 0 && !reduce && (
            <span className="kb-scan absolute inset-x-0 h-[3px] bg-white shadow-[0_0_14px_3px_rgba(255,255,255,0.9)]" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="break-words text-sm font-bold">Your product video</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#5B21B6]/12">
            <div
              className="h-full rounded-full bg-[#5B21B6] transition-all duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)]"
              style={{ width: `${[25, 55, 85, 100][stage]}%` }}
            />
          </div>
        </div>
      </div>

      <dl className="space-y-3 px-4 py-4">
        {LISTING_FIELDS.map((f) => {
          const visible = stage >= f.at;
          return (
            <div key={f.label}>
              <dt className="text-xs font-bold text-[#111]/55">{f.label}</dt>
              <dd className="mt-1 min-h-6 text-[14px] font-semibold leading-6">
                {visible ? (
                  f.typed ? (
                    <Typed text={f.value} speed={f.label === 'Title' ? 34 : 18} reduce={reduce} />
                  ) : (
                    <span className="kb-in block">{f.value}</span>
                  )
                ) : (
                  <span className="block h-4 w-3/4 animate-pulse rounded bg-[#5B21B6]/10" />
                )}
              </dd>
            </div>
          );
        })}
      </dl>

      <div className="border-t-[3px] border-[#111] p-3">
        <div
          className={`relative flex h-11 items-center justify-center gap-2 rounded-full text-[14px] font-extrabold transition-colors duration-300 ${
            stage === 3 ? 'bg-[#5B21B6] text-white' : 'bg-[#5B21B6]/10 text-[#5B21B6]/60'
          }`}
        >
          {stage === 3 ? (
            <>
              <span className="kb-pop flex items-center gap-2">
                <CheckIcon className="h-4 w-4" /> Published to the feed
              </span>
              <span className="kb-ring pointer-events-none absolute inset-0 rounded-full bg-[#5B21B6]" />
            </>
          ) : (
            'Review and publish'
          )}
        </div>
      </div>
    </div>
  );
}

/* ---- Connector demo ---- */

type Sale = { id: number; item: string; amount: number };

const BASE_TOTAL = 245;
const SEED: Sale[] = [
  { id: -1, item: 'Shea body butter', amount: 18.5 },
  { id: -2, item: 'Ankara tote bag', amount: 30 },
];
const NEXT_SALES = [
  { item: 'Air runner sneakers', amount: 45 },
  { item: 'Kente print shirt', amount: 35 },
  { item: 'Wireless earbuds', amount: 60 },
  { item: 'Ankara tote bag', amount: 30 },
];
const CONN_STAGES = [1800, 1500, 3000];

function ConnectorDemo({ run, reduce }: { run: boolean; reduce: boolean }) {
  const stage = useStages(CONN_STAGES, run, reduce, 0);
  const [total, setTotal] = useState(BASE_TOTAL);
  const [feed, setFeed] = useState<Sale[]>(SEED);
  const mem = useRef({ i: 0, id: 0, total: BASE_TOTAL });

  useEffect(() => {
    if (reduce || !run || stage !== 2) return;
    const m = mem.current;
    const base = NEXT_SALES[m.i % NEXT_SALES.length];
    if (m.i % NEXT_SALES.length === 0) m.total = BASE_TOTAL;
    m.i += 1;
    m.id += 1;
    m.total += base.amount;
    setFeed((f) => [{ id: m.id, ...base }, ...f].slice(0, 3));
    setTotal(m.total);
  }, [stage, run, reduce]);

  const copied = stage === 1;

  return (
    <div className="space-y-3 p-4 text-[#111]">
      <div className="rounded-2xl border-2 border-[#111] p-3">
        <p className="text-[11px] font-bold text-[#111]/55">Your link</p>
        <div className="mt-1.5 flex items-center gap-2">
          <LinkIcon className="h-4 w-4 shrink-0 text-[#5B21B6]" />
          <span className="min-w-0 flex-1 break-all text-[13px] font-bold">koombo.app/c/your-name</span>
          <span
            className={`flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold text-white transition-colors duration-300 ${
              copied ? 'bg-[#16A34A]' : 'bg-[#5B21B6]'
            }`}
          >
            {copied ? (
              <>
                <CheckIcon className="h-3 w-3" /> Copied
              </>
            ) : (
              'Copy'
            )}
          </span>
        </div>
      </div>

      <div className="rounded-2xl bg-[#5B21B6] p-4 text-white">
        <p className="text-[11px] font-semibold text-white/70">Earned this week</p>
        <p className="mt-1 text-[30px] font-extrabold leading-none tracking-[-0.02em] tabular-nums">
          GH₵ <Money value={total} reduce={reduce} />
        </p>
      </div>

      <div>
        <p className="text-[11px] font-bold text-[#111]/55">Recent sales</p>
        <ul className="mt-1.5">
          {feed.map((x) => (
            <li key={x.id} className={x.id > 0 ? 'kb-row overflow-hidden' : 'overflow-hidden'}>
              <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border-2 border-[#111]/15 px-3 py-2.5">
                <span className="min-w-0 break-words text-[13px] font-bold">{x.item}</span>
                <span className="shrink-0 whitespace-nowrap pl-2 text-[13px] font-extrabold tabular-nums text-[#16A34A]">
                  + GH₵ {x.amount.toFixed(2)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Panels                                                              */
/* ------------------------------------------------------------------ */

type Kind = 'buyers' | 'sellers' | 'connectors' | 'other';

type PanelData = {
  kind: Kind;
  tag: string;
  headline: string;
  text: string;
  cta: string;
  href: string;
  bg: string;
  strip: string;
  Icon: (p: IconProps) => React.JSX.Element;
};

const PANELS: PanelData[] = [
  {
    kind: 'buyers',
    tag: 'Buyers',
    headline: 'Watch it before you buy it.',
    text: 'Scroll a feed of real product videos, ask the seller questions, and shop with confidence.',
    cta: 'Start shopping',
    href: WEB_APP_URL,
    bg: '#DCD6F7',
    strip: '#8467DB',
    Icon: IconBuyers,
  },
  {
    kind: 'sellers',
    tag: 'Sellers',
    headline: 'Go live, list in seconds.',
    text: 'Show products in motion, let Shuri write the listing, and answer buyers directly.',
    cta: 'Start selling',
    href: '/lister',
    bg: '#FDEDB5',
    strip: '#FFC928',
    Icon: IconSellers,
  },
  {
    kind: 'connectors',
    tag: 'Connectors',
    headline: 'Share products, earn with your link.',
    text: 'Bring sellers to Koombo and advertise their products. Earn whenever your link leads to a sale.',
    cta: 'Become a connector',
    href: '/lister/connectors/signup',
    bg: '#CDEFE0',
    strip: '#5FB791',
    Icon: IconConnectors,
  },
  {
    kind: 'other',
    tag: 'Other stores',
    headline: 'Still photos you have to trust.',
    text: 'Elsewhere you scroll past edited pictures and hope the item shows up the way it looked.',
    cta: 'See the difference',
    href: WEB_APP_URL,
    bg: '#9CC8FF',
    strip: '#2F6FBF',
    Icon: IconOther,
  },
];

function PanelText({
  p,
  children,
}: {
  p: PanelData;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col">
      <span className="hidden xl:block">
        <p.Icon className="h-16 w-16" />
      </span>
      <h3 className="mt-5 hidden text-[48px] font-extrabold leading-[1.05] tracking-[-0.03em] text-[#111] xl:block">
        {p.tag}
      </h3>
      <p className="text-[19px] font-extrabold leading-[1.2] tracking-[-0.015em] text-[#111] sm:text-[26px] xl:mt-4 xl:text-[22px]">
        {p.headline}
      </p>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#111]/75 sm:text-base">{p.text}</p>
      {children}
      <div className="mt-6 xl:mt-auto xl:pt-6">
        <a href={p.href} className={`${HARD_BTN} group bg-white`}>
          {p.cta}
          <Arrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </a>
      </div>
    </div>
  );
}

function ContentGrid({ left, demo }: { left: React.ReactNode; demo: React.ReactNode }) {
  return (
    <div className="grid gap-6 xl:min-h-[594px] xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-8">
      {left}
      <div className="mx-auto w-full min-w-0 max-w-[400px] self-center xl:max-w-none">{demo}</div>
    </div>
  );
}

function SellersContent({ p, show, run, reduce }: { p: PanelData; show: boolean; run: boolean; reduce: boolean }) {
  const stage = useStages(SELLER_STAGES, run, reduce, 3);
  const active = ACTIVE_STEP[stage];

  return (
    <ContentGrid
      left={
        <PanelText p={p}>
          <ol className="mt-5 space-y-2.5">
            {SELLER_STEPS.map((s, i) => {
              const on = i === active;
              return (
                <li
                  key={s}
                  style={{ transitionDelay: show ? `${450 + i * 120}ms` : '0ms' }}
                  className={`flex items-center gap-3 transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)] ${
                    show ? 'translate-x-0 opacity-100' : '-translate-x-5 opacity-0'
                  }`}
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-[#111] text-sm font-extrabold transition-all duration-500 ${
                      on ? 'scale-110 bg-[#111] text-white' : 'bg-white text-[#111]'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className={`min-w-0 text-sm font-bold transition-opacity sm:text-[15px] duration-500 ${on ? 'opacity-100' : 'opacity-60'}`}>{s}</span>
                </li>
              );
            })}
          </ol>
        </PanelText>
      }
      demo={
        <DemoFrame>
          <ListingDemo stage={stage} reduce={reduce} />
        </DemoFrame>
      }
    />
  );
}

function PanelContent({ p, show, run, reduce }: { p: PanelData; show: boolean; run: boolean; reduce: boolean }) {
  if (p.kind === 'sellers') return <SellersContent p={p} show={show} run={run} reduce={reduce} />;

  if (p.kind === 'buyers') {
    return (
      <ContentGrid
        left={
          <PanelText p={p}>
            <PointList items={LIVE_POINTS} kind="good" show={show} />
          </PanelText>
        }
        demo={
          <DemoFrame>
            <LiveCard run={run} reduce={reduce} />
          </DemoFrame>
        }
      />
    );
  }

  if (p.kind === 'connectors') {
    return (
      <ContentGrid
        left={
          <PanelText p={p}>
            <PointList items={CONNECTOR_POINTS} kind="good" show={show} />
          </PanelText>
        }
        demo={
          <DemoFrame>
            <ConnectorDemo run={run} reduce={reduce} />
          </DemoFrame>
        }
      />
    );
  }

  return (
    <ContentGrid
      left={
        <PanelText p={p}>
          <PointList items={STATIC_POINTS} kind="bad" show={show} />
        </PanelText>
      }
      demo={
        <DemoFrame>
          <StaticCard />
        </DemoFrame>
      }
    />
  );
}

function Panel({
  p,
  index,
  active,
  run,
  reduce,
  hover,
  onSelect,
  onClose,
}: {
  p: PanelData;
  index: number;
  active: boolean;
  run: boolean;
  reduce: boolean;
  hover: boolean;
  onSelect: (i: number, viaHover?: boolean) => void;
  onClose: () => void;
}) {
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const onEnter = (e: React.PointerEvent) => {
    if (!hover || e.pointerType !== 'mouse' || active) return;
    if (!window.matchMedia('(min-width: 1280px)').matches) return;
    hoverTimer.current = setTimeout(() => onSelect(index, true), 90);
  };

  const onLeave = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
  };

  useEffect(() => () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
  }, []);

  return (
    <article
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      style={{ backgroundColor: p.bg }}
      className={`ks-panel relative min-w-0 overflow-hidden rounded-[28px] border-[3px] border-[#111] xl:min-h-[680px] ${
        active ? 'ks-active xl:flex-[1_1_0%]' : 'xl:flex-[0_0_88px] md:max-xl:hidden'
      }`}
    >
      {/* phone header row (tabs take over from tablet up) */}
      <button
        type="button"
        id={`ks-h-${p.kind}`}
        aria-expanded={active}
        aria-controls={`ks-b-${p.kind}`}
        aria-label={active ? `Close ${p.tag}` : `Open ${p.tag}`}
        onClick={() => (active ? onClose() : onSelect(index))}
        className="flex w-full items-center gap-3 p-4 text-left outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#5B21B6]/40 sm:p-5 md:hidden"
      >
        <p.Icon className="h-9 w-9 shrink-0 sm:h-11 sm:w-11" />
        <span className="min-w-0 flex-1 text-[19px] font-extrabold leading-tight tracking-[-0.02em] text-[#111] sm:text-[24px]">
          {p.tag}
        </span>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-[3px] border-[#111] bg-white text-[#111] sm:h-10 sm:w-10">
          <PlusIcon className={`h-4 w-4 transition-transform duration-500 ${active ? 'rotate-45' : ''}`} />
        </span>
      </button>

      {/* desktop collapsed strip */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 hidden flex-col justify-between p-4 transition-opacity duration-300 xl:flex ${
          active ? 'pointer-events-none opacity-0' : 'opacity-100 delay-300'
        }`}
      >
        <p.Icon className="h-14 w-14" />
        <span
          className="rotate-180 text-[40px] font-extrabold leading-none tracking-[-0.03em] [writing-mode:vertical-rl]"
          style={{ color: p.strip }}
        >
          {p.tag}
        </span>
      </div>

      {!active && (
        <button
          type="button"
          aria-label={`Show ${p.tag}`}
          onClick={() => onSelect(index)}
          className="absolute inset-0 z-20 hidden cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#5B21B6]/40 xl:block"
        />
      )}

      {/* body */}
      <div id={`ks-b-${p.kind}`} role="region" aria-label={p.tag} className="ks-collapse">
        <div className="ks-clip">
          <div className="ks-body px-4 pb-5 sm:px-5 sm:pb-6 md:pt-6 xl:min-w-[800px] xl:p-10">
            <PanelContent p={p} show={active} run={run && active} reduce={reduce} />
          </div>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const HEAD = [
  { t: 'Shop from a live feed of real products,' },
  { t: 'not photos that lie.', c: 'text-[#5B21B6]' },
];

export default function KoomboStart() {
  const reduce = useReducedMotion();
  const head = useInView<HTMLDivElement>({ threshold: 0.2 });
  const sec = useInView<HTMLDivElement>({ threshold: 0.05, once: false });

  const scrollMode = useMediaQuery(SCROLL_MQ) && !reduce;
  const [active, setActive] = useState(0); // -1 = every panel closed (phones)
  const [auto, setAuto] = useState(true);
  const lockUntil = useRef(0);

  const autoOn = auto && sec.inView && !reduce && !scrollMode;

  // Timed rotation for phones, tablets and short screens.
  useEffect(() => {
    if (!autoOn) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % PANELS.length), AUTO_MS);
    return () => clearTimeout(id);
  }, [autoOn, active]);

  // Desktop: the section pins to the screen and scrolling steps through the cards in order.
  useEffect(() => {
    if (!scrollMode) return;
    const el = sec.ref.current;
    if (!el) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      if (performance.now() < lockUntil.current) return;
      const r = el.getBoundingClientRect();
      const dist = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / dist));
      setActive(Math.min(PANELS.length - 1, Math.floor(p * PANELS.length)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [scrollMode, sec.ref]);

  const select = (i: number) => {
    setAuto(false);
    setActive(i);

    // In scroll mode, clicking a tab scrolls to that card's spot so the scroll listener agrees.
    if (scrollMode) {
      const el = sec.ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dist = Math.max(1, r.height - window.innerHeight);
      lockUntil.current = performance.now() + 900;
      window.scrollTo({
        top: window.scrollY + r.top + ((i + 0.5) / PANELS.length) * dist,
        behavior: 'smooth',
      });
    }
  };

  const close = () => {
    setAuto(false);
    setActive(-1);
  };

  const trackStyle: React.CSSProperties | undefined = scrollMode
    ? { height: `calc(100vh + ${(PANELS.length - 1) * SCROLL_STEP_VH}vh)` }
    : undefined;

  return (
    <section
      id="koombo-start"
      className="relative w-full overflow-x-clip bg-white py-12 text-[#111] antialiased sm:py-20 lg:py-24"
      style={{
        fontFamily: FONT,
        textRendering: 'optimizeLegibility',
        WebkitTapHighlightColor: 'transparent',
        color: INK,
      }}
    >
      <style>{`
        #koombo-start,#koombo-start button,#koombo-start a,#koombo-start dt,#koombo-start dd{font-family:inherit}

        /* Heading: size is set once on the h2; every word span inherits it.
           Letter-spacing is applied per word in em, so it scales with the glyphs
           instead of being inherited from the h2 as a fixed pixel value. */
        #koombo-start .kb-h{font-size:clamp(27px,8.4vw,48px)!important;line-height:1.06!important;letter-spacing:normal!important}
        @media (min-width:768px){
          #koombo-start .kb-h{font-size:clamp(40px,5.2vw,64px)!important;line-height:1.04!important}
        }
        #koombo-start .kb-h span{font-size:inherit!important;line-height:inherit!important;letter-spacing:-0.03em!important}

        @keyframes kb-ring{0%{transform:scale(1);opacity:.5}100%{transform:scale(1.9);opacity:0}}
        @keyframes kb-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        @keyframes kb-pop{0%{transform:scale(.7);opacity:0}60%{transform:scale(1.06);opacity:1}100%{transform:scale(1);opacity:1}}
        @keyframes kb-dot{0%,80%,100%{opacity:.3;transform:none}40%{opacity:1;transform:translateY(-3px)}}
        @keyframes kb-scan{0%{top:0}100%{top:calc(100% - 3px)}}
        @keyframes kb-spin{to{rotate:360deg}}
        @keyframes kb-wiggle{0%,78%,100%{rotate:-6deg}84%{rotate:-1deg}90%{rotate:-9deg}95%{rotate:-4deg}}
        @keyframes kb-nudge{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
        @keyframes kb-row{from{opacity:0;max-height:0;transform:scale(.96)}to{opacity:1;max-height:96px;transform:none}}
        @keyframes ks-prog{from{transform:scaleX(0)}to{transform:scaleX(1)}}

        .kb-ring{animation:kb-ring 2s ease-out infinite}
        .kb-in{animation:kb-in .5s cubic-bezier(.16,1,.3,1) both}
        .kb-pop{animation:kb-pop .55s cubic-bezier(.34,1.56,.64,1) both}
        .kb-dot{animation:kb-dot 1s ease-in-out infinite}
        .kb-scan{animation:kb-scan 1.1s ease-in-out infinite alternate}
        .kb-spin{animation:kb-spin 2.4s linear infinite}
        .kb-wiggle{rotate:-6deg;animation:kb-wiggle 5s ease-in-out infinite}
        .kb-nudge{animation:kb-nudge 1s ease-in-out infinite}
        .kb-row{animation:kb-row .6s cubic-bezier(.16,1,.3,1) both}
        .ks-prog{animation:ks-prog ${AUTO_MS}ms linear forwards}

        /* Keep the selected panel in normal flow so its content is never clipped
           by a collapsed grid row while the user switches between audiences. */
        .ks-collapse{display:none;min-width:0}
        .ks-active .ks-collapse{display:block}
        .ks-clip,.ks-body{min-width:0}
        .ks-body{animation:ks-panel-in .35s cubic-bezier(.16,1,.3,1) both}
        @keyframes ks-panel-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}

        @media (min-width:1280px){
          .ks-panel{transition:flex .8s cubic-bezier(.16,1,.3,1)}
        }

        @media (prefers-reduced-motion: reduce){
          *,*::before,*::after{animation:none!important;transition-duration:.01ms!important;transition-delay:0ms!important}
        }
      `}</style>

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        {/* ---------- HEADER ---------- */}
        <div ref={head.ref} className="max-w-5xl">
          <span
            className={`inline-flex max-w-full items-center gap-2 rounded-full border-[3px] border-[#111] bg-[#E4DAFB] px-3.5 py-1.5 text-xs font-extrabold text-[#111] transition-all duration-700 sm:px-4 sm:text-sm ease-[cubic-bezier(.16,1,.3,1)] ${
              head.inView ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0'
            }`}
          >
            <SparkIcon className="h-3.5 w-3.5 text-[#5B21B6]" />
            Agentic social commerce
          </span>

          <h2
            aria-label="Shop from a live feed of real products, not photos that lie."
            className="kb-h mt-5 max-w-3xl text-balance font-extrabold text-[#111] md:max-w-5xl"
            style={{ fontFamily: FONT }}
          >
            <SplitHeading segments={HEAD} run={head.inView || reduce} />
          </h2>

          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
            <p
              style={{ transitionDelay: '700ms' }}
              className={`max-w-xl text-[15px] font-medium leading-relaxed text-[#111]/80 transition-all duration-1000 ease-[cubic-bezier(.16,1,.3,1)] sm:text-lg ${
                head.inView ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              }`}
            >
              Buyers watch real product videos and talk to the seller before they pay. Sellers list in seconds with
              Shuri, an AI assistant that does the typing for them.
            </p>

            <div
              style={{ transitionDelay: '850ms' }}
              className={`flex shrink-0 flex-col gap-3 transition-all duration-1000 ease-[cubic-bezier(.16,1,.3,1)] sm:flex-row ${
                head.inView ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              }`}
            >
              <a href={WEB_APP_URL} className={`${HARD_BTN} group w-full bg-[#5B21B6] text-white sm:w-auto`}>
                Start shopping
                <Arrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
              <a href="/lister" className={`${HARD_BTN} w-full bg-white sm:w-auto`}>
                Start selling
              </a>
            </div>
          </div>
        </div>

        {/* ---------- TABS ---------- */}
        <Reveal className="mt-10 sm:mt-14">
          <div ref={sec.ref} style={trackStyle}>
          <div className={scrollMode ? 'sticky top-6' : undefined}>
            <div role="tablist" aria-label="Koombo for everyone" className="hidden flex-wrap gap-2.5 md:flex">
              {PANELS.map((p, i) => {
                const on = i === active;
                return (
                  <button
                    key={p.kind}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => select(i)}
                    className={`relative overflow-hidden rounded-full border-[3px] border-[#111] px-5 py-2 text-[15px] font-extrabold outline-none transition-colors duration-300 focus-visible:ring-4 focus-visible:ring-[#5B21B6]/40 ${
                      on ? 'bg-[#111] text-white' : 'bg-white text-[#111] hover:bg-[#F3EFFF]'
                    }`}
                  >
                    {on && autoOn && (
                      <span key={`${i}-${active}`} aria-hidden="true" className="ks-prog absolute inset-0 origin-left bg-white/25" />
                    )}
                    <span className="relative">{p.tag}</span>
                  </button>
                );
              })}
            </div>

            {/* ---------- PANELS ---------- */}
            <div className="mt-4 flex flex-col gap-3 xl:flex-row xl:items-stretch">
              {PANELS.map((p, i) => (
                <Panel
                  key={p.kind}
                  p={p}
                  index={i}
                  active={i === active}
                  run={sec.inView}
                  reduce={reduce}
                  hover={!scrollMode}
                  onSelect={select}
                  onClose={close}
                />
              ))}
            </div>
          </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}