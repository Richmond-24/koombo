import Link from 'next/link';
import SiteHeader from '../components/SiteHeader';
import KoomboFooter from '../components/Footer';

const STEPS = [
	{ n: '01', t: 'Create your account', d: 'Takes about a minute.' },
	{ n: '02', t: 'List with Shuri AI', d: 'Snap a photo, Shuri writes the listing.' },
	{ n: '03', t: 'Start selling', d: 'Get orders and chats instantly.' },
];

function WhatsAppIcon() {
	return (
		<svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
			<path fill="#fff" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z" />
			<path fill="#25D366" d="M9 7.5c-.3 0-.8.3-1 .9-.3 1 .2 2.4 1.6 3.8s2.8 2 3.8 1.7c.6-.2.9-.7.9-1l-1.6-.9-.8.8c-.8-.3-1.9-1.4-2.2-2.2l.8-.8L9 7.5z" />
		</svg>
	);
}

function TelegramIcon() {
	return (
		<svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
			<path fill="#fff" d="M22 3 2 11l6 2.2L10 20l3.2-3.8L18 20 22 3z" />
		</svg>
	);
}

export default function SellerEntryPage() {
	return (
		<>
			<SiteHeader />
			<main className="relative min-h-dvh overflow-x-hidden bg-[#35106F] pt-[104px] text-[#111111] sm:pt-[108px] lg:bg-[#F3EDFC] lg:px-6 lg:pb-8 lg:pt-32">
				<style>{`
        @keyframes k-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
        @keyframes k-sheet { from { opacity: 0; transform: translateY(70px); } to { opacity: 1; transform: none; } }
        @keyframes k-pop { 0% { opacity: 0; transform: scale(.7) translateY(12px); } 70% { transform: scale(1.04); } 100% { opacity: 1; transform: none; } }
        @keyframes k-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
        @keyframes k-zoom { from { transform: scale(1.12); } to { transform: scale(1); } }
        @keyframes k-blob { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(24px,-20px) scale(1.08); } }
        @keyframes k-pulse { 0% { box-shadow: 0 0 0 0 rgba(84,32,168,.45); } 100% { box-shadow: 0 0 0 14px rgba(84,32,168,0); } }
        @keyframes k-ping { 0% { transform: scale(1); opacity: .7; } 100% { transform: scale(2.4); opacity: 0; } }
        @keyframes k-shine { from { transform: translateX(-120%) skewX(-20deg); } to { transform: translateX(260%) skewX(-20deg); } }
        @keyframes k-flow { to { stroke-dashoffset: -24; } }
        @keyframes k-draw { from { stroke-dashoffset: 140; } to { stroke-dashoffset: 0; } }
        @keyframes k-type { 0% { width: 0; } 45%,85% { width: 100%; } 100% { width: 0; } }
        @keyframes k-caret { 50% { border-color: transparent; } }
        @keyframes k-bar { 0% { width: 0; } 55%,90% { width: 100%; } 100% { width: 0; } }
        @keyframes k-live { 0%,50% { opacity: 0; transform: scale(.6); } 60%,90% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(.6); } }
        @keyframes k-notif { 0%,100% { transform: rotate(0); } 8% { transform: rotate(-14deg); } 16% { transform: rotate(12deg); } 24% { transform: rotate(-8deg); } 32% { transform: rotate(0); } }
        .k-rise { opacity: 0; animation: k-rise .7s cubic-bezier(.2,.8,.2,1) forwards; }
        .k-sheet { opacity: 0; animation: k-sheet .9s .45s cubic-bezier(.2,.8,.2,1) forwards; }
        .k-pop { opacity: 0; animation: k-pop .7s cubic-bezier(.2,.9,.3,1.2) forwards; }
        .k-float { animation: k-float 5s ease-in-out infinite; }
        .k-zoom { animation: k-zoom 1.6s cubic-bezier(.2,.8,.2,1) forwards; }
        .k-blob { animation: k-blob 12s ease-in-out infinite; }
        .k-pulse { animation: k-pulse 1.8s ease-out infinite; }
        .k-ping { animation: k-ping 1.8s ease-out infinite; }
        .k-flow { stroke-dasharray: 6 6; animation: k-flow 1s linear infinite; }
        .k-draw { stroke-dasharray: 140; animation: k-draw 1.2s ease forwards; }
        .k-type { display: inline-block; overflow: hidden; white-space: nowrap; border-right: 2px solid #5420A8; animation: k-type 6s steps(26) infinite, k-caret .8s step-end infinite; vertical-align: bottom; }
        .k-bar { animation: k-bar 6s ease-in-out infinite; }
        .k-live { animation: k-live 6s ease infinite; }
        .k-notif { transform-origin: top center; animation: k-notif 3.4s ease-in-out infinite; }
        .k-btn { position: relative; overflow: hidden; }
        .k-btn::after { content: ''; position: absolute; inset: 0 auto 0 0; width: 40%; background: rgba(255,255,255,.25); transform: translateX(-120%) skewX(-20deg); }
        .k-btn:hover::after, .k-btn:active::after { animation: k-shine .8s ease; }
        .k-noscroll { scrollbar-width: none; }
        .k-noscroll::-webkit-scrollbar { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .k-rise, .k-sheet, .k-pop, .k-float, .k-zoom, .k-blob, .k-pulse, .k-ping, .k-flow, .k-draw, .k-type, .k-bar, .k-live, .k-notif, .k-btn:hover::after, .k-btn:active::after { animation: none !important; opacity: 1 !important; transform: none !important; }
          .k-type, .k-bar { width: 100% !important; }
        }
      `}</style>

				<div className="relative mx-auto flex min-h-[calc(100dvh-104px)] w-full max-w-6xl items-center 2xl:max-w-7xl sm:min-h-[calc(100dvh-108px)] lg:min-h-[calc(100dvh-160px)]">
					<section className="flex min-h-[calc(100dvh-104px)] w-full flex-col overflow-hidden bg-white sm:min-h-[calc(100dvh-108px)] lg:grid lg:min-h-[calc(100dvh-160px)] lg:grid-cols-[1.05fr_1fr] lg:rounded-4xl lg:shadow-[0_30px_90px_-30px_rgba(53,16,111,.45)] lg:ring-1 lg:ring-[#35106F]/5">
						{/* IMAGE PANEL (top on mobile, right on desktop) */}
						<div className="relative order-1 h-[54dvh] min-h-[400px] max-h-[560px] overflow-hidden bg-[#35106F] sm:h-[58dvh] sm:max-h-[620px] lg:order-2 lg:h-auto lg:max-h-none lg:min-h-0">
							<img
								src="/44.jpg"
								alt="Koombo seller in their shop"
								className="k-zoom absolute inset-0 h-full w-full object-cover"
							/>
							<div className="absolute inset-0 bg-gradient-to-t from-[#35106F]/95 via-[#35106F]/35 to-[#35106F]/20" />
							<div className="absolute inset-0 bg-gradient-to-b from-[#35106F]/60 via-transparent to-transparent lg:hidden" />

							{/* mobile-only top bar */}
							<div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] lg:hidden">
								<Link
									href="/"
									className="k-rise inline-flex items-center gap-2 rounded-full bg-white/15 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-white ring-1 ring-white/30 backdrop-blur transition active:scale-95"
									style={{ animationDelay: '.1s' }}
								>
									<span aria-hidden className="grid h-7 w-7 place-items-center rounded-full bg-white text-[#5420A8]">←</span>
									Koombo
								</Link>
								<span className="k-rise inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white ring-1 ring-white/30 backdrop-blur" style={{ animationDelay: '.2s' }}>
									<span className="k-pulse h-1.5 w-1.5 rounded-full bg-white" />
									Sellers
								</span>
							</div>

							{/* connecting lines: mobile */}
							<svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full lg:hidden" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
								<path className="k-flow" vectorEffect="non-scaling-stroke" d="M26 27 C 26 36, 50 34, 50 44" stroke="#fff" strokeOpacity=".85" strokeWidth="2" strokeLinecap="round" />
								<path className="k-flow" vectorEffect="non-scaling-stroke" d="M74 36 C 74 41, 50 39, 50 44" stroke="#fff" strokeOpacity=".85" strokeWidth="2" strokeLinecap="round" />
							</svg>
							{/* connecting lines: desktop */}
							<svg aria-hidden className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
								<path className="k-flow" vectorEffect="non-scaling-stroke" d="M26 17 C 26 30, 50 26, 50 38" stroke="#fff" strokeOpacity=".85" strokeWidth="2" strokeLinecap="round" />
								<path className="k-flow" vectorEffect="non-scaling-stroke" d="M74 25 C 74 33, 50 30, 50 38" stroke="#fff" strokeOpacity=".85" strokeWidth="2" strokeLinecap="round" />
							</svg>

							{/* WhatsApp */}
							<div className="k-pop absolute left-[4%] top-[14%] w-[45%] max-w-[220px] lg:top-[4%] lg:w-[48%]" style={{ animationDelay: '.7s' }}>
								<div className="k-float flex items-center gap-2.5 rounded-2xl bg-white p-2.5 shadow-xl sm:gap-3 sm:p-3">
									<span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#25D366] sm:h-10 sm:w-10">
										<WhatsAppIcon />
										<span className="k-ping absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#25D366]" />
									</span>
									<div className="min-w-0">
										<p className="truncate text-[13px] font-bold text-[#111111] sm:text-sm">WhatsApp</p>
										<p className="text-[11px] leading-4 text-[#5B5266] sm:text-xs">Chat with buyers</p>
									</div>
								</div>
							</div>

							{/* Telegram */}
							<div className="k-pop absolute right-[4%] top-[23%] w-[45%] max-w-[220px] lg:top-[13%] lg:w-[48%]" style={{ animationDelay: '.9s' }}>
								<div className="k-float flex items-center gap-2.5 rounded-2xl bg-white p-2.5 shadow-xl [animation-delay:-2.5s] sm:gap-3 sm:p-3">
									<span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#229ED9] sm:h-10 sm:w-10">
										<span className="k-notif grid place-items-center"><TelegramIcon /></span>
										<span className="k-ping absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#229ED9]" />
									</span>
									<div className="min-w-0">
										<p className="truncate text-[13px] font-bold text-[#111111] sm:text-sm">Telegram</p>
										<p className="text-[11px] leading-4 text-[#5B5266] sm:text-xs">Real-time order alerts</p>
									</div>
								</div>
							</div>

							{/* Shuri AI listing card */}
							<div className="k-pop absolute left-1/2 top-[43%] w-[88%] max-w-[330px] -translate-x-1/2 lg:top-[38%] lg:w-[86%]" style={{ animationDelay: '1.1s' }}>
								<div className="rounded-3xl border border-white/60 bg-white/95 p-3.5 shadow-2xl backdrop-blur sm:p-4">
									<div className="flex items-center gap-3">
										<span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#5420A8] text-xs font-black text-white">AI</span>
										<div className="min-w-0 flex-1">
											<p className="text-sm font-bold text-[#35106F]">AI listing</p>
											<p className="text-xs text-[#5B5266]">Powered by Shuri AI</p>
										</div>
										<span className="k-live inline-flex items-center gap-1 rounded-full bg-[#F3EDFC] px-2 py-1 text-[11px] font-bold text-[#5420A8]">✓ Live</span>
									</div>

									<div className="mt-2.5 rounded-xl bg-[#F3EDFC] px-3 py-2">
										<p className="text-[11px] font-semibold uppercase tracking-wider text-[#5420A8]">Title</p>
										<p className="mt-0.5 text-sm font-semibold text-[#111111]">
											<span className="k-type max-w-full">Handmade Kente tote bag</span>
										</p>
									</div>

									<div className="mt-2 flex items-center justify-between text-xs text-[#5B5266]">
										<span>Suggested price</span>
										<span className="font-bold text-[#35106F]">GH₵ 120</span>
									</div>
									<div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F3EDFC]">
										<div className="k-bar h-full rounded-full bg-[#5420A8]" />
									</div>
								</div>
							</div>

							<p className="k-rise absolute bottom-12 left-5 right-5 text-lg font-extrabold leading-tight text-white sm:text-2xl lg:bottom-9 lg:left-9 lg:right-9 lg:text-2xl xl:text-3xl" style={{ animationDelay: '1.2s' }}>
								Turn your products into a thriving online business.
							</p>
						</div>

						{/* CONTENT (bottom sheet on mobile, left column on desktop) */}
						<div className="k-sheet relative z-10 order-2 flex flex-1 flex-col justify-center rounded-t-4xl bg-white px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-5 shadow-[0_-20px_50px_-20px_rgba(53,16,111,.35)] sm:px-10 lg:order-1 lg:mt-0 lg:rounded-none lg:px-10 lg:py-12 lg:shadow-none xl:px-14">
							<span aria-hidden className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-[#35106F]/15 lg:hidden" />

							<Link
								href="/"
								className="group mb-8 hidden w-fit items-center gap-2 rounded-full bg-[#F3EDFC] py-1.5 pl-2 pr-4 text-sm font-semibold text-[#35106F] transition hover:bg-[#5420A8] hover:text-white lg:inline-flex"
							>
								<span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-white text-[#5420A8] transition group-hover:-translate-x-0.5">←</span>
								Back to Koombo
							</Link>

							<p className="k-rise mb-3 hidden w-fit items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#5420A8] lg:inline-flex" style={{ animationDelay: '.18s' }}>
								<span className="k-pulse h-2 w-2 rounded-full bg-[#5420A8]" />
								Seller onboarding
							</p>

							<h1 className="k-rise max-w-lg text-[1.75rem] font-black leading-[1.08] tracking-tight text-[#35106F] min-[400px]:text-[2rem] sm:text-4xl lg:text-[2.6rem] xl:text-5xl" style={{ animationDelay: '.6s' }}>
								Grow your business with Koombo
							</h1>

							<p className="k-rise mt-4 max-w-md text-[15px] leading-7 text-[#5B5266] sm:text-base" style={{ animationDelay: '.7s' }}>
								Sign in to manage your seller account, or create a new one and set up your store in minutes.
							</p>

							<div className="k-rise mt-6 grid gap-3 sm:grid-cols-2" style={{ animationDelay: '.8s' }}>
								<Link
									href="/seller/setup"
									className="k-btn order-1 inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-[#5420A8] px-5 text-base font-bold text-white shadow-lg shadow-[#5420A8]/30 transition duration-300 hover:-translate-y-0.5 hover:bg-[#35106F] active:translate-y-0 active:scale-[.98] sm:order-2"
								>
									Create account <span aria-hidden>→</span>
								</Link>
								<Link
									href="/seller/signin"
									className="order-2 inline-flex min-h-14 items-center justify-center rounded-2xl border-2 border-[#35106F] px-5 text-base font-bold text-[#35106F] transition duration-300 hover:-translate-y-0.5 hover:bg-[#35106F] hover:text-white active:translate-y-0 active:scale-[.98] sm:order-1"
								>
									Sign in
								</Link>
							</div>

							<p className="k-rise mt-4 text-sm text-[#77717E]" style={{ animationDelay: '.9s' }}>
								New seller? Creating an account starts the guided listing setup.
							</p>

							<ol className="k-noscroll -mx-5 mt-6 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-1 lg:border-t lg:border-[#35106F]/10 lg:pt-6 xl:grid-cols-3">
								{STEPS.map((s, i) => (
									<li
										key={s.n}
										className="k-rise min-w-[68%] shrink-0 snap-start rounded-2xl bg-[#F3EDFC]/80 p-3.5 transition duration-300 hover:-translate-y-1 hover:bg-[#F3EDFC] sm:min-w-0"
										style={{ animationDelay: `${1 + i * 0.1}s` }}
									>
										<span className="text-xs font-black text-[#5420A8]">{s.n}</span>
										<p className="mt-1 text-sm font-bold leading-snug text-[#35106F]">{s.t}</p>
										<p className="mt-0.5 text-xs leading-5 text-[#5B5266]">{s.d}</p>
									</li>
								))}
							</ol>
						</div>
					</section>
				</div>
			</main>
			<KoomboFooter />
		</>
	);
}