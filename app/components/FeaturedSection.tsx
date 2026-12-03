'use client';

import { useState } from 'react';

/* =========================================================
   BRANDS: official marks from the Simple Icons CDN
   (served in each brand's own color)
========================================================= */

const BRANDS = [
  { name: 'Product Hunt', src: 'https://cdn.simpleicons.org/producthunt' },
  { name: 'Crunchbase', src: 'https://cdn.simpleicons.org/crunchbase' },
  { name: 'TechCrunch', src: 'https://cdn.simpleicons.org/techcrunch' },
  { name: 'Wellfound', src: 'https://cdn.simpleicons.org/wellfound' },
];

function BrandLogo({ name, src }: { name: string; src: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <span className="inline-flex items-center gap-2 sm:gap-3">
      {!failed && (
        <img
          src={src}
          alt=""
          draggable={false}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-7 w-7 shrink-0 select-none object-contain min-[400px]:h-8 min-[400px]:w-8 sm:h-9 sm:w-9 lg:h-11 lg:w-11"
        />
      )}
      <span className="text-lg font-bold leading-none tracking-tight text-[#252525] min-[400px]:text-xl sm:text-2xl lg:text-[26px]">
        {name}
      </span>
    </span>
  );
}

/* =========================================================
   SECTION
========================================================= */

export default function FeaturedSection() {
  const renderRow = (hidden: boolean) => (
    <ul
      className="feat-row flex shrink-0 items-center gap-10 pr-10 sm:gap-14 sm:pr-14 lg:gap-20 lg:pr-20"
      aria-hidden={hidden || undefined}
      {...(hidden ? { 'data-clone': 'true' } : {})}
    >
      {BRANDS.map((b) => (
        <li key={b.name} className="inline-flex shrink-0 cursor-default select-none items-center">
          <BrandLogo name={b.name} src={b.src} />
        </li>
      ))}
    </ul>
  );

  return (
    <section
      aria-labelledby="featured-heading"
      className="featured-section border-y border-[#ECE8E2] bg-[#FBFAF8] px-0 py-5 sm:py-6 lg:py-8"
      style={{ fontFamily: "var(--font-featured), sans-serif" }}
    >
      <style>{`
        @keyframes featFadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: none; }
        }
        @keyframes featScroll {
          from { transform: translateX(0); }
          to { transform: translateX(-100%); }
        }
        .feat-label { animation: featFadeUp .7s cubic-bezier(.16,1,.3,1) both; }
        .feat-marquee {
          animation: featFadeUp .8s .15s cubic-bezier(.16,1,.3,1) both;
          -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 8%, #000 92%, transparent 100%);
          mask-image: linear-gradient(90deg, transparent 0, #000 8%, #000 92%, transparent 100%);
        }
        .feat-track { width: max-content; }
        .feat-row { animation: featScroll 28s linear infinite; }
        @media (min-width: 1024px) { .feat-row { animation-duration: 36s; } }
        .feat-marquee:hover .feat-row { animation-play-state: paused; }

        @media (prefers-reduced-motion: reduce) {
          .feat-label, .feat-marquee { animation: none !important; }
          .feat-marquee { -webkit-mask-image: none; mask-image: none; }
          .feat-track { width: auto; justify-content: center; padding: 0 1rem; }
          .feat-row { animation: none !important; flex-wrap: wrap; justify-content: center; row-gap: 1.25rem; padding-right: 0; }
          .feat-row[data-clone] { display: none; }
        }
      `}</style>

      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-4 sm:gap-5">
        <h2
          id="featured-heading"
          className="feat-label m-0 px-4 text-center text-[9px] font-medium uppercase leading-none tracking-[0.22em] text-[#77716B] sm:text-[10px]"
        >
          Featured &amp; listed on
        </h2>

        <div className="feat-marquee w-full overflow-hidden">
          <div className="feat-track flex">
            {renderRow(false)}
            {renderRow(true)}
          </div>
        </div>
      </div>
    </section>
  );
}