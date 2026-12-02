'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { ArrowRight, Gift, Home, Info, LogIn, LogOut, Menu, Phone, Play, Store, User, UserPlus, Users, X } from 'lucide-react';
import { AUTH_COMPLETED_KEY, openAuthPopup } from '../../lib/auth-popup';

const navLinks = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'About', href: '/about', icon: Info },
  { label: 'Connector', href: '/connectors', icon: Users },
  { label: 'Contact', href: '/contact', icon: Phone },
];

export default function SiteHeader({
  ctaLabel = 'Become a Vendor',
  demoHref = '/watch-demo',
  promoHref = '/seller',
  loginHref = '/login',
  signupHref = '/signup',
}: {
  ctaLabel?: string;
  demoHref?: string;
  promoHref?: string;
  loginHref?: string;
  signupHref?: string;
}) {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [profile, setProfile] = useState<{ name: string; email: string; avatarUrl: string }>({ name: '', email: '', avatarUrl: '' });
  const profileRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refreshProfile = () => {
    setSignedIn(Boolean(localStorage.getItem('koombo_buyer_token')));
    try {
      const buyer = JSON.parse(localStorage.getItem('koombo_buyer') || '{}');
      const name = buyer.fullName || buyer.name || buyer.firstName || localStorage.getItem('koombo_buyer_name') || '';
      const email = buyer.email || localStorage.getItem('koombo_buyer_email') || '';
      setProfile({ name, email, avatarUrl: buyer.avatarUrl || buyer.photoUrl || '' });
    } catch {
      setProfile({
        name: localStorage.getItem('koombo_buyer_name') || '',
        email: localStorage.getItem('koombo_buyer_email') || '',
        avatarUrl: '',
      });
    }
  };

  const isSignedIn = () => hydrated && signedIn;

  useEffect(() => {
    refreshProfile();
    setHydrated(true);
    window.addEventListener('storage', refreshProfile);
    window.addEventListener('koombo:auth-completed', refreshProfile);
    return () => {
      window.removeEventListener('storage', refreshProfile);
      window.removeEventListener('koombo:auth-completed', refreshProfile);
    };
  }, []);

  // Lock body scroll when menu is open
  useEffect(() => {
    if (isMenuOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isMenuOpen]);

  // Close profile dropdown on outside click / Escape
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setIsProfileOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsProfileOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  // Close dropdown on route change
  useEffect(() => {
    setIsProfileOpen(false);
  }, [pathname]);

  // Small delay on mouse leave so the dropdown doesn't flicker shut
  const openProfile = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setIsProfileOpen(true);
  };
  const scheduleCloseProfile = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setIsProfileOpen(false), 150);
  };

  const signOut = () => {
    const buyerAuthKeys = [
      'koombo_buyer_token',
      'koombo_buyer_id',
      'koombo_buyer',
      'koombo_buyer_name',
      'koombo_buyer_email',
      AUTH_COMPLETED_KEY,
    ];
    buyerAuthKeys.forEach((key) => localStorage.removeItem(key));
    setProfile({ name: '', email: '', avatarUrl: '' });
    setIsProfileOpen(false);
    setIsMenuOpen(false);
    window.dispatchEvent(new Event('koombo:auth-completed'));
    window.location.assign('/');
  };

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[100]">
      {/* PROMO BANNER: deep dark gray, slim, with a soft shimmer, gift chip and a "List now" pill */}
      <div className="kb-promo relative h-[30px] overflow-hidden bg-[#18181B] sm:h-[36px]">
        {/* soft neutral glow on both sides */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 140% at 0% 50%, rgba(255,255,255,.07) 0%, transparent 70%), radial-gradient(60% 140% at 100% 50%, rgba(255,255,255,.07) 0%, transparent 70%)',
          }}
        />
        {/* hairline at the bottom to separate it from the header */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/10" />
        {/* moving shine */}
        <div aria-hidden="true" className="kb-shine pointer-events-none absolute inset-y-0 w-1/3" />

        <Link
          href={promoHref}
          aria-label="Free flyer when you list your business today. List now"
          className="group relative mx-auto flex h-full max-w-[1400px] items-center justify-center gap-2 px-3 text-white sm:gap-3 sm:px-6 lg:px-10"
        >
          {/* gift chip (teal blue) */}
          <span className="kb-wiggle flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#0E8FA8] shadow-[0_0_0_3px_rgba(255,255,255,.08)] sm:h-[22px] sm:w-[22px]">
            <Gift className="h-[10px] w-[10px] sm:h-3 sm:w-3" strokeWidth={2.4} aria-hidden="true" />
          </span>

          {/* FREE tag */}
          <span className="shrink-0 rounded-[5px] bg-white px-1.5 py-[1px] text-[10px] font-black uppercase leading-[14px] tracking-[0.08em] text-[#18181B] sm:text-[11px] sm:leading-4">
            Free
          </span>

          {/* message */}
          <span className="min-w-0 truncate text-[12px] font-semibold leading-none tracking-[-0.005em] text-white/95 sm:text-[14px]">
            <span className="sm:hidden">Flyer when you list today</span>
            <span className="hidden sm:inline">
              Get a free flyer when you list your business today
            </span>
          </span>

          {/* action pill */}
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-2 py-[2px] text-[10px] font-bold text-white ring-1 ring-white/25 transition-all duration-300 group-hover:bg-white group-hover:text-[#18181B] sm:px-3 sm:py-[3px] sm:text-[12px]">
            List now
            <ArrowRight
              className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5"
              strokeWidth={2.6}
              aria-hidden="true"
            />
          </span>
        </Link>
      </div>

      {/* MAIN HEADER */}
      <header className="relative z-[100]">
        <div className="w-full rounded-b-2xl border-x-0 sm:border-x border-b border-[#E5E7EB] bg-white/95 backdrop-blur-xl shadow-sm sm:mx-auto sm:max-w-[1400px] sm:rounded-b-2xl">
          {/* Mobile: h-16 | Desktop: h-18 */}
          <div className="flex items-center justify-between h-[72px] sm:h-20 px-4 sm:px-6 lg:px-8">
            {/* LEFT: Brand logo lockup (icon + Lufga wordmark as ONE logo) */}
            <Link
              href="/"
              className="group flex shrink-0 items-center gap-0.5 sm:gap-1"
              aria-label="Koombo home"
            >
              <img
                src="/re.png"
                alt=""
                aria-hidden="true"
                className="h-7 w-auto shrink-0 object-contain sm:h-12"
              />
              <span className="kb-lufga -ml-0.5 whitespace-nowrap text-[38px] font-black leading-none tracking-[-0.05em] text-[#2B2D31] sm:text-[58px]">
                Koombo
              </span>
            </Link>

            {/* CENTER: Desktop Nav Only */}
            <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-8 xl:gap-10">
              {navLinks.map(({ label, href, icon: Icon }) => {
                const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);
                return (
                  <Link key={label} href={href} aria-current={isActive ? 'page' : undefined} className={`group relative inline-flex items-center gap-2 text-[15px] font-medium transition-colors ${isActive ? 'text-[#6D28D9]' : 'text-[#101820] hover:text-[#6D28D9]'}`}>
                    <Icon size={18} />
                    {label}
                    <span className={`absolute -bottom-1 left-0 h-0.5 rounded-full bg-[#6D28D9] transition-all duration-300 ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}`} />
                  </Link>
                );
              })}
            </nav>

            {/* RIGHT: Hamburger (Mobile) + CTAs (Desktop) */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMenuOpen(true)}
                className="lg:hidden p-3 -mr-2 rounded-full hover:bg-gray-100 active:scale-95 transition-all"
                aria-label="Open menu"
              >
                <Menu size={24} className="text-[#101820]" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={() => {
                  refreshProfile();
                  if (isSignedIn()) setIsMenuOpen(true);
                  else openAuthPopup('signup');
                }}
                className="lg:hidden grid h-10 w-10 place-items-center rounded-full bg-[#0E8FA8] text-white transition hover:bg-[#0B7287] active:scale-95"
                aria-label={isSignedIn() ? 'Open account menu' : 'Create account or sign in'}
              >
                {profile.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profile.avatarUrl} alt="" className="h-full w-full rounded-full object-cover" />
                ) : profile.name ? (
                  <span className="text-sm font-bold">{profile.name.trim().charAt(0).toUpperCase()}</span>
                ) : (
                  <User size={20} fill="currentColor" strokeWidth={0} />
                )}
              </button>

              {/* Desktop CTAs */}
              <div className="hidden lg:flex items-center gap-4 xl:gap-6">
                <Link href="/seller" className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#101820] transition-colors hover:text-[#6D28D9]">
                  <Store size={18} />
                  {ctaLabel}
                </Link>

                {/* PROFILE PILL (Airbnb style) with hover dropdown */}
                <div
                  ref={profileRef}
                  className="relative"
                  onMouseEnter={openProfile}
                  onMouseLeave={scheduleCloseProfile}
                >
                  <button
                    type="button"
                    onClick={() => {
                      refreshProfile();
                      setIsProfileOpen((open) => !open);
                    }}
                    aria-haspopup="menu"
                    aria-expanded={isProfileOpen}
                    aria-label={isSignedIn() ? 'Account menu' : 'Create account'}
                    className={`flex items-center gap-3 rounded-full border bg-white py-1.5 pl-3.5 pr-1.5 transition-shadow hover:shadow-md ${
                      isProfileOpen ? 'border-[#D1D5DB] shadow-md' : 'border-[#DDDDDD]'
                    }`}
                  >
                    <Menu size={18} className="text-[#101820]" strokeWidth={2.2} />
                    {/* profile icon (teal blue) */}
                    <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[#0E8FA8] text-white">
                      {profile.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={profile.avatarUrl} alt="" className="h-full w-full object-cover" />
                      ) : profile.name ? (
                        <span className="text-xs font-bold leading-none">{profile.name.trim().charAt(0).toUpperCase()}</span>
                      ) : (
                        <User size={18} fill="currentColor" strokeWidth={0} />
                      )}
                    </span>
                  </button>

                  {/* Signed-in profile details appear on hover or click. */}
                  <div
                    role="menu"
                    aria-label="Account"
                    className={`absolute right-0 top-full z-[130] w-64 pt-2 transition-all duration-200 ${
                      isProfileOpen
                        ? 'pointer-events-auto translate-y-0 opacity-100'
                        : 'pointer-events-none -translate-y-1 opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white py-2 shadow-[0_8px_30px_rgba(0,0,0,0.14)]">
                      {isSignedIn() ? (
                        <>
                          <div className="border-b border-[#E5E7EB] px-4 py-3">
                            <p className="truncate text-sm font-bold text-[#101820]">{profile.name || 'Your account'}</p>
                            {profile.email && <p className="mt-1 truncate text-xs text-gray-500">{profile.email}</p>}
                          </div>
                          {/* Sign out button */}
                          {isSignedIn() && (
                            <button
                              type="button"
                              onClick={signOut}
                              className="flex w-full items-center gap-3 px-4 py-3 text-left text-[15px] text-[#101820] transition-colors hover:bg-gray-50"
                            >
                              <LogOut size={18} className="text-[#EF4444]" />
                              Sign out
                            </button>
                          )}
                        </>
                      ) : <>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsProfileOpen(false);
                          openAuthPopup('signup');
                        }}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left text-[15px] font-semibold text-[#101820] transition-colors hover:bg-gray-50"
                      >
                        <UserPlus size={18} className="text-[#0E8FA8]" />
                        Create account
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsProfileOpen(false);
                          openAuthPopup('signin');
                        }}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left text-[15px] text-[#101820] transition-colors hover:bg-gray-50"
                      >
                        <LogIn size={18} className="text-[#6B7280]" />
                        Log in
                      </button>
                      </>}

                      <div className="my-2 border-t border-[#E5E7EB]" />

                      <Link
                        href="/lister"
                        role="menuitem"
                        className="flex items-center gap-3 px-4 py-3 text-[15px] text-[#101820] transition-colors hover:bg-gray-50"
                      >
                        <Store size={18} className="text-[#6B7280]" />
                        {ctaLabel}
                      </Link>
                      <Link
                        href="/connectors"
                        role="menuitem"
                        className="flex items-center gap-3 px-4 py-3 text-[15px] text-[#101820] transition-colors hover:bg-gray-50"
                      >
                        <Users size={18} className="text-[#6B7280]" />
                        Connectors
                      </Link>

                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
      </div>
      <div aria-hidden="true" className="h-[102px] sm:h-[116px]" />

      {/* MOBILE SLIDE-OUT MENU DRAWER - Full width */}
      {isMenuOpen && (
        <>
          <div className="fixed inset-0 bg-black/30 backdrop-blur-[2px] z-[110] lg:hidden animate-fadeIn" onClick={() => setIsMenuOpen(false)} />
          <div className="fixed top-0 left-0 bottom-0 w-full bg-white z-[120] lg:hidden shadow-2xl animate-slideIn overflow-y-auto" style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
            <div className="p-5 flex flex-col h-full">
              {/* Drawer Header: same logo lockup as the main header */}
              <div className="flex items-center justify-between mb-6">
                <Link
                  href="/"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex shrink-0 items-center gap-0.5"
                  aria-label="Koombo home"
                >
                  <img src="/re.png" alt="" aria-hidden="true" className="h-9 w-auto shrink-0 object-contain sm:h-12" />
                  <span className="kb-lufga -ml-0.5 whitespace-nowrap text-[48px] font-black leading-none tracking-[-0.05em] text-[#2B2D31] sm:text-[58px]">
                    Koombo
                  </span>
                </Link>
                <button onClick={() => setIsMenuOpen(false)} className="p-2 rounded-full hover:bg-gray-100 transition-colors" aria-label="Close menu">
                  <X size={22} className="text-[#101820]" strokeWidth={2} />
                </button>
              </div>

              {/* Navigation Links */}
              <nav className="space-y-1 flex-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
                  return (
                    <Link key={link.label} href={link.href} onClick={() => setIsMenuOpen(false)} className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-base transition-all ${isActive ? 'bg-[#6D28D9]/10 text-[#6D28D9] font-semibold' : 'text-[#101820] hover:bg-gray-50'}`}>
                      <Icon size={20} strokeWidth={2} />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </nav>

              {/* Mobile CTAs */}
              <div className="mt-6 pt-6 border-t border-gray-100 space-y-3">
                <Link href="/seller" onClick={() => setIsMenuOpen(false)} className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl border border-gray-200 text-base font-semibold text-[#101820] hover:bg-gray-50 transition-all">
                  <Store size={18} strokeWidth={2} />
                  {ctaLabel}
                </Link>
                {isSignedIn() ? (
                  <div className="space-y-2 rounded-xl border border-gray-200 p-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0E8FA8] font-bold text-white">
                        {profile.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={profile.avatarUrl} alt="" className="h-full w-full object-cover" />
                        ) : profile.name ? profile.name.trim().charAt(0).toUpperCase() : <User size={20} fill="currentColor" strokeWidth={0} />}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#101820]">{profile.name || 'Your account'}</p>
                        {profile.email && <p className="truncate text-xs text-gray-500">{profile.email}</p>}
                      </div>
                    </div>
                    <button type="button" onClick={signOut} className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-base font-semibold text-red-600 transition-all hover:bg-red-50">
                      <LogOut size={18} strokeWidth={2} />
                      Sign out
                    </button>
                  </div>
                ) : (
                  <>
                    <button type="button" onClick={() => { setIsMenuOpen(false); openAuthPopup('signup'); }} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#6D28D9] px-4 py-3 text-base font-bold text-white transition-all hover:bg-[#5B21B6]">
                      <UserPlus size={18} strokeWidth={2} />
                      Create account
                    </button>
                    <button type="button" onClick={() => { setIsMenuOpen(false); openAuthPopup('signin'); }} className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-base font-semibold text-[#101820] hover:bg-gray-50 transition-all">
                      <LogIn size={18} strokeWidth={2} />
                      Log in
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      <style jsx global>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideIn { from { transform: translateX(-100%); } to { transform: translateX(0); } }
        .animate-fadeIn { animation: fadeIn 0.2s ease-out forwards; }
        .animate-slideIn { animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

        /* Promo banner */
        @keyframes kb-slide-down { from { transform: translateY(-100%); } to { transform: translateY(0); } }
        .kb-promo { animation: kb-slide-down 0.55s cubic-bezier(0.16, 1, 0.3, 1) both; }

        @keyframes kb-shine-move {
          0%   { transform: translateX(-120%); skewX(-20deg); }
          55%, 100% { transform: translateX(420%); skewX(-20deg); }
        }
        .kb-shine {
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.14), transparent);
          animation: kb-shine-move 5.5s ease-in-out 1s infinite;
        }

        @keyframes kb-wiggle {
          0%, 72%, 100% { transform: rotate(0) scale(1); }
          78% { transform: rotate(-14deg) scale(1.12); }
          84% { transform: rotate(12deg) scale(1.12); }
          90% { transform: rotate(-8deg) scale(1.06); }
          95% { transform: rotate(4deg) scale(1); }
        }
        .kb-wiggle { animation: kb-wiggle 4.5s ease-in-out 1.5s infinite; }

        @media (prefers-reduced-motion: reduce) {
          .kb-promo, .kb-shine, .kb-wiggle { animation: none !important; }
        }

        .kb-lufga {
          font-family: 'Lufga', 'DM Sans', 'Inter', ui-sans-serif, system-ui, sans-serif;
        }
      `}</style>
    </>
  );
}
