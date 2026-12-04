
"use client";

/**
 * Koombo Shop: Coming Soon page.
 * Simple two-tone design (deep purple + white) with light Figma-style motion:
 * drifting cursors, floating product frames and a looping progress bar.
 * Pure CSS animation. Respects prefers-reduced-motion.
 */

function Cursor({ label, className }: { label: string; className: string }) {
  return (
    <div className={`pointer-events-none absolute z-20 hidden md:block ${className}`} aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="#FFFFFF" className="drop-shadow-lg">
        <path d="M4 2.5 20 11l-7.2 1.9L9.6 20z" stroke="#4C1D95" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
      <span className="ml-4 -mt-1 inline-block whitespace-nowrap rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#4C1D95] shadow-lg">
        {label}
      </span>
    </div>
  );
}

function ProductFrame({ className, delay }: { className: string; delay: string }) {
  return (
    <div
      className={`kb-float pointer-events-none absolute z-10 hidden w-36 rounded-3xl border border-white/15 bg-white/10 p-3 backdrop-blur-md sm:w-44 ${className}`}
      style={{ animationDelay: delay }}
      aria-hidden="true"
    >
      <div className="kb-shimmer aspect-[4/3] w-full rounded-2xl" />
      <div className="mt-3 h-2.5 w-3/4 rounded-full bg-white/25" />
      <div className="mt-2 h-2.5 w-1/2 rounded-full bg-white/15" />
    </div>
  );
}

export default function ShopPage() {
  return (
    <main
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-[#3B1B73] text-white"
      style={{ fontFamily: "'Lufga', 'DM Sans', 'Inter', system-ui, sans-serif" }}
    >
      <style>{`
        @keyframes kb-float { 0%,100% { transform: translateY(0) rotate(var(--kb-rot,0deg)); } 50% { transform: translateY(-16px) rotate(var(--kb-rot,0deg)); } }
        @keyframes kb-shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        @keyframes kb-rise { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes kb-cursor-1 { 0%,100% { transform: translate(0,0); } 30% { transform: translate(80px,30px); } 60% { transform: translate(30px,110px); } }
        @keyframes kb-cursor-2 { 0%,100% { transform: translate(0,0); } 40% { transform: translate(-90px,-50px); } 70% { transform: translate(-30px,-100px); } }
        @keyframes kb-progress { 0%,100% { width: 10%; } 50% { width: 72%; } }
        @keyframes kb-orb { 0%,100% { transform: translate(0,0); } 50% { transform: translate(50px,30px); } }

        .kb-float { animation: kb-float 7s ease-in-out infinite; }
        .kb-shimmer {
          background: linear-gradient(110deg, rgba(255,255,255,.08) 30%, rgba(255,255,255,.28) 50%, rgba(255,255,255,.08) 70%);
          background-size: 200% 100%;
          animation: kb-shimmer 2.6s linear infinite;
        }
        .kb-rise { opacity: 0; animation: kb-rise .8s cubic-bezier(.2,.8,.2,1) forwards; }
        .kb-cursor-1 { animation: kb-cursor-1 10s ease-in-out infinite; }
        .kb-cursor-2 { animation: kb-cursor-2 12s ease-in-out infinite; }
        .kb-progress { animation: kb-progress 6s ease-in-out infinite; }
        .kb-orb { animation: kb-orb 16s ease-in-out infinite; }

        @media (prefers-reduced-motion: reduce) {
          .kb-float, .kb-shimmer, .kb-cursor-1, .kb-cursor-2, .kb-progress, .kb-orb { animation: none !important; }
          .kb-rise { animation: none !important; opacity: 1; }
        }
      `}</style>

      {/* One soft glow in the same purple */}
      <div className="kb-orb absolute -right-24 -top-24 -z-10 h-[26rem] w-[26rem] rounded-full bg-[#5B21B6]/60 blur-[110px]" aria-hidden="true" />

      <header className="relative z-30 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="/" className="flex items-center gap-2">
          <img src="/logo.png" alt="Koombo" className="h-9 w-auto" />
          <span className="text-lg font-extrabold tracking-tight">Shop</span>
        </a>
      </header>

      {/* Floating art, desktop only */}
      <ProductFrame className="left-[6%] top-[24%] [--kb-rot:-5deg] md:block" delay="0s" />
      <ProductFrame className="right-[6%] top-[20%] [--kb-rot:5deg] md:block" delay="1.2s" />
      <ProductFrame className="bottom-[12%] left-[12%] [--kb-rot:4deg] lg:block" delay="2.2s" />
      <ProductFrame className="bottom-[10%] right-[11%] [--kb-rot:-4deg] lg:block" delay="0.6s" />

      <div className="kb-cursor-1 absolute left-[16%] top-[17%] z-20">
        <Cursor label="Ama" className="" />
      </div>
      <div className="kb-cursor-2 absolute right-[18%] top-[64%] z-20">
        <Cursor label="Kwame" className="" />
      </div>

      <section className="relative z-30 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 pb-16 pt-6 text-center sm:px-8">
        <p
          className="kb-rise text-xs font-bold uppercase tracking-[0.2em] text-[#D9CCF5]"
          style={{ animationDelay: "0.05s" }}
        >
          Koombo Shop
        </p>

        <h1
          className="kb-rise mt-5 text-[2.6rem] font-black uppercase leading-[0.98] tracking-[-0.045em] min-[400px]:text-5xl sm:text-7xl"
          style={{ animationDelay: "0.2s" }}
        >
          Coming soon
        </h1>

        <p
          className="kb-rise mt-6 max-w-lg text-base leading-7 text-[#E3D9F8] sm:text-lg sm:leading-8"
          style={{ animationDelay: "0.35s" }}
        >
          Find what you want, and more. Real products from real sellers, with a chat right inside the app.
        </p>

        <div className="kb-rise mt-9 w-full max-w-xs" style={{ animationDelay: "0.5s" }}>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
            <div className="kb-progress h-full rounded-full bg-white" />
          </div>
        </div>

        <a
          href="/"
          className="kb-rise mt-10 w-full rounded-full bg-white px-8 py-4 text-center font-bold text-[#3B1B73] transition hover:bg-[#F1EAFF] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto sm:py-3.5"
          style={{ animationDelay: "0.65s" }}
        >
          Back to home
        </a>
      </section>
    </main>
  );
}