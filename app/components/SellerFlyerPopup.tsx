'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ShoppingBag, X } from 'lucide-react';
import { hasAuthenticated } from '../../lib/auth-popup';

const PERKS = ['Designed with your shop name', 'Sized for WhatsApp, Status and print', 'Account setup takes about a minute'];

function Flyer() {
  const cells = [1,1,1,0,1, 1,0,1,1,0, 1,1,1,0,1, 0,1,0,1,1, 1,0,1,1,1];
  return (
    <div className="relative h-[280px] w-[210px]">
      <div className="absolute inset-0 translate-x-2 translate-y-1 rotate-[7deg] rounded-2xl bg-[#C9B2F2]" />
      <div className="absolute inset-0 -translate-x-1 rotate-[2deg] rounded-2xl bg-white shadow-md" />
      <div className="kfp-float absolute inset-0 overflow-hidden rounded-2xl p-4 text-white shadow-[0_24px_40px_-14px_rgba(53,16,111,.65)]" style={{ background: 'linear-gradient(160deg, #7B3FE0 0%, #5420A8 45%, #35106F 100%)' }}>
        <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/10" />
        <div className="relative flex items-center justify-between"><span className="text-[14px] font-extrabold">koombo<span className="text-[#FFD84D]">.</span></span><span className="rounded-full border border-white/45 px-2 py-[3px] text-[7px] font-bold uppercase tracking-[0.16em]">Seller</span></div>
        <p className="relative mt-5 text-[22px] font-black uppercase leading-[1.02]">Your shop is live on <span className="text-[#FFD84D]">Koombo</span></p>
        <div className="relative mt-3.5 grid grid-cols-3 gap-1.5">{['#E9DDF7','#FBE7C8','#D8EFE3'].map((tint) => <div key={tint} className="grid h-[50px] place-items-center rounded-lg" style={{ backgroundColor: tint }}><ShoppingBag size={18} color="#5420A8" /></div>)}</div>
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-xl bg-white p-2.5 text-black"><div><p className="text-[10px] font-extrabold text-[#35106F]">Shop with me</p><p className="text-[8px] text-black/55">@yourshop on Koombo</p></div><div className="grid h-[30px] w-[30px] grid-cols-5 gap-px rounded border-2 border-black bg-white p-[2px]">{cells.map((c,i)=><span key={i} className={c ? 'bg-black' : 'bg-white'} />)}</div></div>
      </div>
      <div className="kfp-burst absolute -right-4 -top-4 grid h-[58px] w-[58px] place-items-center"><span className="absolute inset-0 rotate-45 rounded-lg bg-[#FFD84D]"/><span className="absolute inset-0 rounded-lg bg-[#FFD84D]"/><span className="relative text-[14px] font-black text-[#1E1033]">FREE</span></div>
    </div>
  );
}

export default function SellerFlyerPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const hidden = pathname?.startsWith('/seller') ?? false;

  useEffect(() => {
    if (hidden || hasAuthenticated()) return;

    const stopPopup = () => {
      setOpen(false);
    };

    const force = new URLSearchParams(window.location.search).has('flyer');
    // Always show on a fresh page load so the offer is visible during rollout.
    // The `flyer` query flag still opens it immediately for quick previews.
    const timer = window.setTimeout(() => {
      if (!hasAuthenticated()) setOpen(true);
    }, force ? 300 : 4000);

    window.addEventListener('koombo:auth-completed', stopPopup);
    window.addEventListener('storage', stopPopup);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('koombo:auth-completed', stopPopup);
      window.removeEventListener('storage', stopPopup);
    };
  }, [hidden]);

  function dismiss() { setOpen(false); }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') dismiss(); };
    window.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ctaRef.current?.focus({ preventScroll: true });
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = previousOverflow; };
  }, [open]);

  if (hidden || !open) return null;
  return (
    <div className="kfp fixed inset-0 z-[150] flex items-start justify-center overflow-y-auto px-3 pb-3 pt-[max(3.5rem,calc(env(safe-area-inset-top)+3rem))] sm:px-6 sm:pb-8 sm:pt-[max(5.5rem,calc(env(safe-area-inset-top)+5rem))]">
      <style>{`
        .kfp { font-family: Inter, "Segoe UI", Arial, sans-serif; }
        @keyframes kfp-fade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes kfp-in { from { opacity: 0; transform: translateY(18px) scale(.98) } to { opacity: 1; transform: none } }
        @keyframes kfp-float { 0%,100% { transform: rotate(-3deg) translateY(0) } 50% { transform: rotate(-3deg) translateY(-6px) } }
        @keyframes kfp-spin { to { transform: rotate(360deg) } }
        .kfp-backdrop { animation: kfp-fade .3s ease both }
        .kfp-card { animation: kfp-in .4s cubic-bezier(.2,.8,.2,1) both }
        .kfp-float { transform: rotate(-3deg); animation: kfp-float 5s ease-in-out infinite }
        .kfp-burst { animation: kfp-spin 14s linear infinite }
        @media (prefers-reduced-motion: reduce) { .kfp-backdrop,.kfp-card,.kfp-float,.kfp-burst { animation: none !important } }
      `}</style>
      <button type="button" aria-label="Close offer" onClick={dismiss} className="kfp-backdrop fixed inset-0 cursor-default bg-[#1E1033]/55 backdrop-blur-[2px]" />
      <div role="dialog" aria-modal="true" aria-labelledby="kfp-title" className="kfp-card relative z-[1] grid max-h-[calc(100dvh-5rem)] w-full max-w-[480px] shrink-0 grid-cols-1 overflow-y-auto rounded-[20px] bg-white shadow-[0_20px_60px_-20px_rgba(53,16,111,.65)] sm:max-h-[calc(100dvh-7rem)] sm:max-w-[760px] sm:grid-cols-[0.92fr_1.08fr] sm:rounded-[28px]">
        <button type="button" onClick={dismiss} aria-label="Close" className="absolute right-2.5 top-2.5 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-[#35106F] shadow ring-1 ring-black/5 sm:right-3 sm:top-3 sm:h-9 sm:w-9"><X size={18}/></button>
        <div className="relative grid min-h-0 place-items-center overflow-hidden bg-[#EDE3FB] px-6 py-3 sm:py-10">
          <div className="pointer-events-none absolute -left-10 top-6 h-32 w-32 rounded-full bg-[#D4C1F6] blur-2xl"/>
          <div className="relative h-[126px] w-[94px] sm:h-[280px] sm:w-[210px]">
            <div className="absolute left-0 top-0 origin-top-left scale-[.45] sm:scale-100"><Flyer/></div>
          </div>
        </div>
        <div className="flex flex-col justify-center px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-9 sm:py-10">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F3EDFC] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#5420A8] sm:py-1.5 sm:text-[11px]"><span className="h-2 w-2 rounded-full bg-[#5420A8]"/>New sellers</span>
          <h2 id="kfp-title" className="mt-2 text-[19px] font-extrabold leading-[1.12] tracking-tight text-[#35106F] sm:mt-3 sm:text-[30px]">Get a <span className="rounded-md bg-[#FFD84D] px-1.5 text-[#1E1033]">free flyer</span> when you sign up as a seller</h2>
          <p className="mt-1.5 text-[12.5px] leading-[18px] text-[#5B5266] sm:mt-3 sm:text-[15px] sm:leading-7">Create your Koombo seller account and we’ll design a ready-to-share flyer for your shop, free.</p>
          <ul className="mt-4 hidden space-y-2.5 sm:block">{PERKS.map(perk=><li key={perk} className="flex items-center gap-2.5 text-sm font-medium text-[#1E1033]"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#5420A8] text-white"><Check size={12} strokeWidth={3}/></span>{perk}</li>)}</ul>
          <div className="mt-3 flex flex-col gap-1 sm:mt-6 sm:gap-2.5"><Link ref={ctaRef} href="/seller/setup" className="group inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#5420A8] px-6 text-[14px] font-bold text-white shadow-lg transition hover:bg-[#35106F] sm:h-12 sm:text-[15px]">Claim my free flyer<ArrowRight size={18}/></Link><button type="button" onClick={dismiss} className="h-8 rounded-full text-sm font-semibold text-[#5B5266] hover:text-[#35106F] sm:h-9">Maybe later</button></div>
          <p className="mt-1 hidden text-center text-[10px] leading-4 text-[#77717E] sm:block sm:text-left sm:text-[11px]">For new sellers who sign up. One flyer per account.</p>
        </div>
      </div>
    </div>
  );
}