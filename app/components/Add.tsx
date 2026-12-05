'use client';

/**
 * Koombo live shopping hero. Save as a page, e.g. app/live/page.tsx.
 * Assets (put in /public, file names are case-sensitive):
 *   /live-phone.jpg  photo shown inside the phone (a live-selling still)
 *   /live-hero.jpg   tall product photo bleeding off the right edge
 *   /koombo-qr.png   QR code to open Koombo (a placeholder shows until it exists)
 * Any missing photo falls back to /44.jpg so the page never breaks, including after a refresh.
 */
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ShoppingBag, Heart, MessageCircle, Share2, Radio } from 'lucide-react';
import SiteHeader from '../components/SiteHeader';

const BANNER = '#D4C1F6'; // light royal purple
const ROYAL = '#5420A8';
const DEEP = '#35106F';
const INK = '#1E1033';
const FALLBACK_IMG = '/44.jpg';

const STEPS = [
	{ n: '01', t: 'Shop from live feed videos', d: 'Scroll a live feed of real products from real sellers, shown on video.' },
	{ n: '02', t: 'Chat with sellers', d: 'Ask questions and see items up close before you buy.' },
	{ n: '03', t: 'Buy in one tap', d: 'Tap Buy Now and your order is on its way.' },
];

const SIDE_ITEMS = [
	{ name: 'Leather sandals', price: 'GH₵ 85', tint: '#F4E9D8' },
	{ name: 'Beaded bracelet', price: 'GH₵ 40', tint: '#DDEFE6' },
];

/**
 * Image that survives refreshes. If the file fails to load it swaps to the fallback (or calls onFail).
 * The mount check matters: with server rendering, an image can fail BEFORE React attaches onError,
 * so we also test img.complete / naturalWidth once the component is on the page.
 */
function SafeImg({
	src,
	fallback,
	onFail,
	alt,
	className,
}: {
	src: string;
	fallback?: string;
	onFail?: () => void;
	alt: string;
	className?: string;
}) {
	const [current, setCurrent] = useState(src);
	const ref = useRef<HTMLImageElement>(null);

	function fail() {
		if (fallback && current !== fallback) setCurrent(fallback);
		else onFail?.();
	}

	useEffect(() => {
		const el = ref.current;
		if (el && el.complete && el.naturalWidth === 0) fail();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [current]);

	return <img ref={ref} src={current} alt={alt} onError={fail} className={className} />;
}

function QrPlaceholder() {
	return (
		<svg viewBox="0 0 21 21" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
			<rect width="21" height="21" fill="#fff" />
			{[[0, 0], [14, 0], [0, 14]].map(([x, y]) => (
				<g key={`${x}-${y}`}>
					<rect x={x} y={y} width="7" height="7" fill="#111" />
					<rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
					<rect x={x + 2} y={y + 2} width="3" height="3" fill="#111" />
				</g>
			))}
			{Array.from({ length: 90 }).map((_, i) => {
				const x = 8 + ((i * 7) % 13);
				const y = 1 + ((i * 11) % 19);
				return (i * 13) % 3 === 0 ? <rect key={i} x={x} y={y} width="1" height="1" fill="#111" /> : null;
			})}
		</svg>
	);
}

export default function KoomboLiveHero() {
	const [qrFailed, setQrFailed] = useState(false);

	return (
		<>
			<SiteHeader />
			<main className="kl" style={{ color: INK }}>
				<style>{`
					.kl { font-family: "Ubuntu", "Inter", "Segoe UI", "Helvetica Neue", Arial, sans-serif; }
					@keyframes kl-rise { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
					@keyframes kl-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }
					@keyframes kl-pulse { 0%,100% { opacity: 1; } 50% { opacity: .35; } }
					.kl-rise { opacity: 0; animation: kl-rise .8s cubic-bezier(.2,.8,.2,1) forwards; }
					.kl-float { animation: kl-float 6s ease-in-out infinite; }
					.kl-live { animation: kl-pulse 1.4s ease-in-out infinite; }
					@media (prefers-reduced-motion: reduce) {
						.kl-rise, .kl-float, .kl-live { animation: none !important; opacity: 1 !important; transform: none !important; }
					}
				`}</style>

				{/* HERO */}
				<section
					className="relative flex min-h-dvh flex-col items-center overflow-hidden px-5 pb-28 pt-28 lg:flex-row lg:justify-start lg:px-0 lg:pb-28 lg:pl-[6%] lg:pt-24 xl:pl-[9%]"
					style={{ backgroundColor: BANNER }}
				>
					{/* PHONE CLUSTER: fixed 370x510 canvas, scaled down on small screens so nothing overlaps */}
					<div
						className="kl-rise relative order-2 mt-10 h-[357px] w-[259px] shrink-0 min-[400px]:h-[408px] min-[400px]:w-[296px] lg:order-1 lg:mt-0 lg:h-[510px] lg:w-[370px]"
						style={{ animationDelay: '.15s' }}
					>
						<div className="absolute left-0 top-0 h-[510px] w-[370px] origin-top-left scale-[.7] min-[400px]:scale-[.8] lg:scale-100">
							{/* left app screen (peeks out behind the phone) */}
							<div className="absolute left-0 top-[112px] h-[270px] w-[120px] overflow-hidden rounded-2xl bg-white p-2.5 shadow-[0_18px_36px_-16px_rgba(53,16,111,.5)]">
								<div className="flex gap-2 text-[9px] font-semibold leading-none">
									<span>Live</span>
									<span className="text-black/35">Drops</span>
								</div>
								<p className="mt-3 text-[10px] font-bold leading-none">Today’s Drop</p>
								<div className="mt-1.5 rounded-lg border-2 border-black p-1.5">
									<p className="whitespace-nowrap text-[9px] font-bold leading-none">Kente Totes</p>
									<div className="mt-1.5 h-14 rounded-md" style={{ backgroundColor: '#E9DDF7' }} />
								</div>
								<p className="mt-2.5 text-[9px] font-semibold leading-none text-black/50">Dec 10</p>
								<div className="mt-1.5 rounded-lg border-2 border-black p-1.5">
									<p className="whitespace-nowrap text-[9px] font-bold leading-none">Beaded Sets</p>
								</div>
							</div>

							{/* right app screen (peeks out behind the phone) */}
							<div className="absolute right-0 top-[112px] h-[270px] w-[120px] overflow-hidden rounded-2xl bg-white py-2.5 pl-[54px] pr-2 shadow-[0_18px_36px_-16px_rgba(53,16,111,.5)]">
								<div className="h-2 w-full rounded-full bg-black/10" />
								<div className="mt-3 space-y-3">
									{SIDE_ITEMS.map((it) => (
										<div key={it.name}>
											<div className="h-11 w-full rounded-lg" style={{ backgroundColor: it.tint }} />
											<p className="mt-1.5 truncate text-[9px] font-bold leading-none">{it.name}</p>
											<p className="mt-1 text-[9px] font-bold leading-none text-black/60">{it.price}</p>
											<span className="mt-1.5 block w-fit rounded-full bg-black px-2 py-1 text-[8px] font-bold leading-none text-white">Buy Now</span>
										</div>
									))}
								</div>
							</div>

							{/* centre phone */}
							<div
								className="kl-float absolute left-[70px] top-0 h-[500px] w-[230px] overflow-hidden rounded-[2.2rem] border-[3px] border-black shadow-[0_30px_60px_-20px_rgba(30,16,51,.6)]"
								style={{ backgroundColor: DEEP }}
							>
								<SafeImg
									src="/live-phone.jpg"
									fallback={FALLBACK_IMG}
									alt="Seller showing a product live on Koombo"
									className="absolute inset-0 h-full w-full object-cover"
								/>
								<div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/70" />

								{/* top bar */}
								<div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 px-3.5 pt-4 text-white">
									<span className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold leading-none">
										<span className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[9px] font-black" style={{ backgroundColor: ROYAL }}>K</span>
										<span className="truncate">KenteQueen</span>
									</span>
									<span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-600 px-2 py-1 text-[10px] font-bold leading-none">
										<Radio size={10} className="kl-live" /> 3.3k
									</span>
								</div>

								{/* side action icons */}
								<div className="absolute bottom-[118px] right-2.5 flex flex-col items-center gap-3.5 text-white">
									{[Heart, MessageCircle, Share2].map((Icon, i) => (
										<span key={i} className="grid h-9 w-9 place-items-center rounded-full bg-black/40 backdrop-blur">
											<Icon size={16} />
										</span>
									))}
								</div>

								{/* bottom: product tag + chat bar + buy */}
								<div className="absolute inset-x-0 bottom-0 space-y-2 p-3">
									<p className="w-fit rounded-full bg-white px-3 py-1.5 text-[10px] font-bold leading-none text-black">Kente tote · GH₵ 120</p>
									<div className="flex items-center gap-2">
										<span className="flex h-9 min-w-0 flex-1 items-center rounded-full bg-black/50 px-3 text-[11px] leading-none text-white/80 backdrop-blur">Say something…</span>
										<span className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[11px] font-bold leading-none text-white" style={{ backgroundColor: ROYAL }}>
											<ShoppingBag size={12} /> Buy
										</span>
									</div>
								</div>
							</div>
						</div>
					</div>

					{/* TEXT + DOWNLOAD BLOCK */}
					<div className="relative z-10 order-1 w-full max-w-xl text-center lg:order-2 lg:max-w-none lg:flex-1 lg:pl-14 lg:text-left">
						<h1 className="kl-rise mx-auto max-w-[30rem] text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:mx-0 lg:text-5xl xl:text-[3.4rem]" style={{ animationDelay: '.05s' }}>
							The Live Shopping Marketplace
						</h1>
						<p className="kl-rise mx-auto mt-4 max-w-md text-base leading-7 sm:text-lg lg:mx-0" style={{ animationDelay: '.15s' }}>
							Shop, sell, and connect around the things you love.
						</p>

						{/* Desktop: label + QR box + buttons, like the reference */}
						<div className="kl-rise mt-7 hidden lg:block" style={{ animationDelay: '.25s' }}>
							<p className="text-sm font-bold">Open Koombo on your phone</p>
							<div className="mt-3 flex items-center gap-5">
								<div className="h-[140px] w-[140px] shrink-0 overflow-hidden rounded-2xl border-[3px] border-black bg-white p-2.5">
									{qrFailed ? (
										<QrPlaceholder />
									) : (
										<SafeImg
											src="/koombo-qr.png"
											onFail={() => setQrFailed(true)}
											alt="Scan to open Koombo"
											className="h-full w-full object-contain"
										/>
									)}
								</div>
								<div className="flex flex-col gap-3">
									<Link
										href="/shop"
										className="inline-flex h-12 min-w-[11rem] items-center justify-center rounded-full px-7 text-base font-bold text-white transition duration-300 hover:-translate-y-0.5 active:scale-[.98]"
										style={{ backgroundColor: ROYAL, boxShadow: '0 12px 28px -12px rgba(84,32,168,.7)' }}
									>
										Start shopping
									</Link>
									<Link
										href="/seller/setup"
										className="inline-flex h-12 min-w-[11rem] items-center justify-center rounded-full border-2 border-black px-7 text-base font-bold transition duration-300 hover:-translate-y-0.5 hover:bg-black hover:text-white active:scale-[.98]"
									>
										Start selling
									</Link>
								</div>
							</div>
						</div>

						{/* Mobile and tablet: buttons only */}
						<div className="kl-rise mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center lg:hidden" style={{ animationDelay: '.25s' }}>
							<Link
								href="/shop"
								className="inline-flex h-12 items-center justify-center rounded-full px-7 text-base font-bold text-white transition active:scale-[.98] sm:min-w-[11rem]"
								style={{ backgroundColor: ROYAL, boxShadow: '0 12px 28px -12px rgba(84,32,168,.7)' }}
							>
								Start shopping
							</Link>
							<Link
								href="/seller/setup"
								className="inline-flex h-12 items-center justify-center rounded-full border-2 border-black px-7 text-base font-bold transition active:scale-[.98] sm:min-w-[11rem]"
							>
								Start selling
							</Link>
						</div>
					</div>

					{/* RIGHT-EDGE PHOTO (xl and up, bleeds off the right and bottom edges) */}
					<div
						className="kl-rise pointer-events-none absolute bottom-0 right-0 top-24 hidden w-[22%] overflow-hidden rounded-tl-[3rem] xl:block"
						style={{ animationDelay: '.35s', backgroundColor: DEEP }}
					>
						<SafeImg
							src="/live-hero.jpg"
							fallback={FALLBACK_IMG}
							alt=""
							className="h-full w-full object-cover object-[center_30%]"
						/>
					</div>

					{/* HOW IT WORKS pill */}
					<a
						href="#how-it-works"
						className="absolute bottom-8 left-1/2 inline-flex h-12 -translate-x-1/2 items-center gap-2.5 rounded-full border px-7 text-base font-medium transition duration-300 hover:bg-black hover:text-white"
						style={{ borderColor: 'rgba(30,16,51,.3)' }}
					>
						<ChevronDown size={18} /> How it works
					</a>
				</section>

				{/* HOW IT WORKS */}
				<section id="how-it-works" className="scroll-mt-4 bg-white px-5 py-16 sm:py-20 lg:px-16">
					<div className="mx-auto max-w-5xl">
						<h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">How it works</h2>
						<ol className="mt-10 grid gap-4 sm:grid-cols-3 sm:gap-5">
							{STEPS.map((s) => (
								<li
									key={s.n}
									className="flex flex-col rounded-3xl border-[3px] border-black bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#1E1033]"
								>
									<span className="grid h-10 w-10 place-items-center rounded-full border-2 border-black text-sm font-black" style={{ backgroundColor: BANNER }}>
										{s.n}
									</span>
									<p className="mt-5 text-xl font-bold leading-snug">{s.t}</p>
									<p className="mt-2 text-[15px] leading-6 text-black/70">{s.d}</p>
								</li>
							))}
						</ol>
					</div>
				</section>
			</main>
		</>
	);
}