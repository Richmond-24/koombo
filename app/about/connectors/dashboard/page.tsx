'use client';

import React, { useEffect, useState } from 'react';

type Connector = { _id?: string; fullName?: string; referralCode?: string; email?: string; mobileMoneyNumber?: string; mobileMoneyNetwork?: string; minimumWithdrawalAmount?: number };
type AnalyticsPoint = { date: string; count: number }
type ActivityItem = { id: string; type: string; name: string; status?: string; createdAt?: string }
type DashboardAnalytics = {
  totalReferrals: number;
  referralsInRange: number;
  rangeDays: number;
  referralsByDate: AnalyticsPoint[];
  recentActivity: ActivityItem[];
};

const COMMISSION_RATE = 3; // percent
const PAYOUT_THRESHOLD = 1000;
const MERCH_GOAL = 10;
const money = (value: number) => `GH₵${(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const RANGES = ['7d', '30d', '90d'] as const;
const MERCH_ITEMS = [
  { id: 'tee', label: 'T-shirt' },
  { id: 'cap', label: 'Cap' },
  { id: 'mug', label: 'Mug' },
] as const;
type MerchId = (typeof MERCH_ITEMS)[number]['id'];

const NAV = [
  { id: 'overview', label: 'Overview', icon: 'M4 5a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10-3a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7z' },
  { id: 'earnings', label: 'Earnings', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
  { id: 'invite', label: 'Invite sellers', icon: 'M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z' },
  { id: 'merch', label: 'Merch rewards', icon: 'M20 12v8H4v-8M2 7h20v5H2V7zm10 13V7m0 0H7.5a2.5 2.5 0 110-5C11 2 12 7 12 7zm0 0h4.5a2.5 2.5 0 100-5C13 2 12 7 12 7z' },
  { id: 'referrals', label: 'Referrals', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
] as const;

const getInviteLink = (referralCode?: string) => {
  if (!referralCode) return '';
  const path = `/seller/setup?ref=${encodeURIComponent(referralCode)}`;
  return typeof window === 'undefined' ? path : `${window.location.origin}${path}`;
};

/* ---------- Animated counter ---------- */
function useCountUp(target: number, duration = 1200, delay = 200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf = 0;
    const from = 0;
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const t = Math.min(Math.max((now - start) / duration, 0), 1);
      setValue(from + (target - from) * (1 - Math.pow(1 - t, 4)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, delay]);
  return value;
}

export default function ConnectorDashboard() {
  const [connectorId, setConnectorId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<(typeof RANGES)[number]>('7d');
  const [connector, setConnector] = useState<Connector | null>(null);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [ledgerSummary, setLedgerSummary] = useState<{ availableBalance?: number; totalEarned?: number; pending?: number; totalWithdrawn?: number; minimumWithdrawalAmount?: number }>({});
  const [withdrawalAmount, setWithdrawalAmount] = useState('100');
  const [withdrawalMessage, setWithdrawalMessage] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);
  const [shareNotice, setShareNotice] = useState('');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [merchItem, setMerchItem] = useState<MerchId>('tee');
  const [navOpen, setNavOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<string>('overview');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const resolved = params.get('connector') || localStorage.getItem('connector_id');
    if (resolved) {
      setConnectorId(resolved);
      localStorage.setItem('connector_id', resolved);
    }
  }, []);

  /* Drawer: lock background scroll + close on Escape */
  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setNavOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [navOpen]);

  /* Close drawer if the screen grows to desktop size */
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setNavOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('connector_token') : null;
    if (!connectorId && !token) {
      setLoading(false);
      return;
    }

    async function load() {
      setLoading(true);
      setLoadError(null);
      const globalTimeoutId = setTimeout(() => {
        setLoading(false);
        setLoadError('Failed to load dashboard. Please check your connection.');
      }, 10000);

      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('connector_token') : null;
        const headers: any = token ? { Authorization: `Bearer ${token}` } : {};
        const apiBase =
          process.env.NEXT_PUBLIC_API_BASE ||
          (typeof window !== 'undefined' && window.location.hostname.includes('localhost') ? 'http://localhost:5000' : '');
        if (!apiBase) throw new Error('API missing');

        const controller = new AbortController();
        setTimeout(() => controller.abort(), 5000);

        const res = await fetch(`${apiBase}/api/connectors/auth/me`, { headers, signal: controller.signal });
        const json = await res.json().catch(() => null);

        if (res.ok && json?.connector) {
          setConnector(json.connector);
          if (json.connector._id) {
            localStorage.setItem('connector_id', json.connector._id);
            setConnectorId(json.connector._id);
          }
        } else if (connectorId) {
          const r2 = await fetch(`${apiBase}/api/connectors/${connectorId}`, { signal: controller.signal });
          const j2 = await r2.json().catch(() => null);
          setConnector(j2?.data || j2?.connector || j2 || null);
        }

        const currentId = connectorId || (typeof window !== 'undefined' ? localStorage.getItem('connector_id') : null);
        if (currentId) {
          const [analyticsRes, ledgerRes, settingsRes] = await Promise.all([
            fetch(`${apiBase}/api/connectors/${currentId}/analytics?range=${timeRange}`, {
              headers: { ...headers, Accept: 'application/json' },
              signal: controller.signal,
            }),
            fetch(`${apiBase}/api/connectors/${currentId}/ledger-summary`, {
              headers: { ...headers, Accept: 'application/json' },
              signal: controller.signal,
            }),
            fetch(`${apiBase}/api/connectors/${currentId}/payout-settings`, {
              headers: { ...headers, Accept: 'application/json' },
              signal: controller.signal,
            }),
          ]);
          const analyticsJson = await analyticsRes.json().catch(() => null);
          const ledgerJson = await ledgerRes.json().catch(() => null);
          const settingsJson = await settingsRes.json().catch(() => null);
          setAnalytics(analyticsRes.ok && analyticsJson?.data ? analyticsJson.data : null);
          if (ledgerJson?.success) setLedgerSummary(ledgerJson.summary || {});
          if (settingsJson?.success) {
            setConnector((existing) => ({
              ...(existing || {}),
              mobileMoneyNumber: settingsJson.payoutSettings?.mobileMoneyNumber || existing?.mobileMoneyNumber || '',
              mobileMoneyNetwork: settingsJson.payoutSettings?.mobileMoneyNetwork || existing?.mobileMoneyNetwork || '',
              minimumWithdrawalAmount: settingsJson.minimumWithdrawalAmount || existing?.minimumWithdrawalAmount || 100,
            }));
          }
        }
        clearTimeout(globalTimeoutId);
      } catch {
        setConnector(null);
        setAnalytics(null);
        clearTimeout(globalTimeoutId);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [connectorId, timeRange]);

  const goTo = (id: string) => {
    setActiveNav(id);
    setNavOpen(false);
    if (typeof document !== 'undefined') {
      // wait a tick so the body scroll lock is released before scrolling
      window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    }
  };

  const handleCopyCode = () => {
    if (!connector?.referralCode) return;
    navigator.clipboard.writeText(connector.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyInviteLink = async () => {
    const link = getInviteLink(connector?.referralCode);
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const sellerInviteLink = connector?.referralCode ? getInviteLink(connector.referralCode) : '';
  const whatsappSellerLink = sellerInviteLink
    ? `https://wa.me/?text=${encodeURIComponent(
        `Hi! Start selling on Koombo today. Use my invite link to list your products and grow your business: ${sellerInviteLink}`
      )}`
    : '';

  const notify = (msg: string) => {
    setShareNotice(msg);
    window.setTimeout(() => setShareNotice(''), 3500);
  };

  const copySellerInvite = async () => {
    if (!sellerInviteLink) return;
    try {
      await navigator.clipboard.writeText(sellerInviteLink);
      notify('Seller invite link copied. Paste it in WhatsApp or Telegram.');
    } catch {
      notify('Could not copy automatically. Please select and copy manually.');
    }
  };

  const shareSellerInvite = async () => {
    if (!sellerInviteLink) return;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'List your products on Koombo',
          text: 'Use this invite link to create your seller account and list your products on Koombo.',
          url: sellerInviteLink,
        });
        notify('Invite shared.');
      } else {
        await copySellerInvite();
      }
    } catch (error) {
      if ((error as DOMException)?.name === 'AbortError') return;
      await copySellerInvite();
    }
  };

  const totalReferrals = useCountUp(analytics?.totalReferrals ?? 0);
  const referralsInRange = useCountUp(analytics?.referralsInRange ?? 0, 1200, 300);
  const earningsRaw = (analytics?.totalReferrals ?? 0) * 5;
  const earnings = useCountUp(earningsRaw, 1400, 200);
  const activeSellerCount = (analytics?.recentActivity ?? []).filter((item) =>
    ['active', 'approved', 'verified', 'complete', 'live'].includes(String(item.status || '').toLowerCase())
  ).length;

  const minimumWithdrawal = Number(ledgerSummary.minimumWithdrawalAmount || connector?.minimumWithdrawalAmount || 100);
  const availableBalance = Number(ledgerSummary.availableBalance ?? 0);
  const remainingToMinimum = Math.max(minimumWithdrawal - availableBalance, 0);

  const handleWithdrawalRequest = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('connector_token') : null;
    const currentId = connectorId || (typeof window !== 'undefined' ? localStorage.getItem('connector_id') : null);
    if (!currentId || !token) return;
    const typedAmount = Number(withdrawalAmount || 0);
    if (!Number.isFinite(typedAmount) || typedAmount <= 0) {
      setWithdrawalMessage('Enter a valid withdrawal amount.');
      return;
    }
    setWithdrawing(true);
    setWithdrawalMessage('');
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_BASE || (typeof window !== 'undefined' && window.location.hostname.includes('localhost') ? 'http://localhost:5000' : '');
      const response = await fetch(`${apiBase}/api/connectors/${currentId}/withdrawals/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          amount: typedAmount,
          mobileMoneyNumber: connector?.mobileMoneyNumber || '',
          mobileMoneyNetwork: connector?.mobileMoneyNetwork || '',
        }),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || !json?.success) throw new Error(json?.error || 'Withdrawal request failed.');
      setWithdrawalMessage('Withdrawal requested successfully.');
      setWithdrawalAmount(String(minimumWithdrawal));
      const summaryResponse = await fetch(`${apiBase}/api/connectors/${currentId}/ledger-summary`, { headers: { Authorization: `Bearer ${token}` } });
      const summaryJson = await summaryResponse.json().catch(() => null);
      if (summaryJson?.success) setLedgerSummary(summaryJson.summary || {});
    } catch (error) {
      setWithdrawalMessage(error instanceof Error ? error.message : 'Withdrawal request failed.');
    } finally {
      setWithdrawing(false);
    }
  };

  const currentSellers = Math.round(totalReferrals);
  const isMerchUnlocked = (analytics?.totalReferrals ?? 0) >= MERCH_GOAL;
  const payoutProgress = Math.min((earningsRaw / PAYOUT_THRESHOLD) * 100, 100);
  const payoutRemaining = Math.max(PAYOUT_THRESHOLD - earningsRaw, 0);

  /* chart geometry */
  const series = analytics?.referralsByDate ?? [];
  const maxCount = Math.max(...series.map((p) => p.count), 1);
  const pts = series.map((p, i) => ({
    x: 30 + (i / Math.max(series.length - 1, 1)) * 740,
    y: 170 - (p.count / maxCount) * 120,
    ...p,
  }));
  const linePath = pts.length
    ? pts.reduce((acc, p, i) => {
        if (i === 0) return `M ${p.x} ${p.y}`;
        const prev = pts[i - 1];
        const cx = (prev.x + p.x) / 2;
        return `${acc} C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
      }, '')
    : 'M 30 170 L 770 170';
  const areaPath = pts.length ? `${linePath} L ${pts[pts.length - 1].x} 190 L ${pts[0].x} 190 Z` : '';

  /* Touch + mouse: find the nearest point under the pointer */
  const handleChartMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pts.length) return;
    const r = e.currentTarget.getBoundingClientRect();
    const vx = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1) * 800;
    const idx = Math.round(((vx - 30) / 740) * (pts.length - 1));
    setHoverIdx(Math.min(Math.max(idx, 0), pts.length - 1));
  };

  if (loading) {
    return (
      <div className="kd min-h-screen px-4 sm:px-8 py-6 sm:py-8">
        <Styles />
        <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
          <div className="skeleton h-9 w-44 sm:w-56" />
          <div className="skeleton h-44 sm:h-56" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton h-24 sm:h-32" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!connectorId || loadError || !connector) {
    return (
      <ErrorShell
        title={!connectorId ? 'Invalid access' : loadError ? 'Connection error' : 'Account not found'}
        message={loadError || (!connectorId ? 'No connector ID provided.' : 'Connector account not found.')}
        action={
          loadError ? (
            <button onClick={() => window.location.reload()} className="btn btn-purple w-full">
              Try again
            </button>
          ) : undefined
        }
      />
    );
  }

  const firstName = (connector.fullName?.split(' ')[0] || '').trim();
  const initials = (connector.fullName?.charAt(0) || '?').toUpperCase();
  const activity = analytics?.recentActivity ?? [];

  return (
    <div className="kd min-h-screen">
      <Styles />

      {shareNotice && (
        <div role="status" className="toast fixed left-4 right-4 sm:left-auto sm:right-4 top-4 z-[60] sm:max-w-sm rounded-xl px-4 py-3 text-sm font-semibold pop-in">
          {shareNotice}
        </div>
      )}

      {/* Mobile overlay (always mounted so it can fade) */}
      <div className={`scrim lg:hidden ${navOpen ? 'show' : ''}`} onClick={() => setNavOpen(false)} aria-hidden />

      {/* Sidebar / drawer */}
      <aside className={`side ${navOpen ? 'open' : ''} fixed inset-y-0 left-0 z-50 flex flex-col`} aria-label="Dashboard navigation">
        <div className="flex items-center gap-3 px-5 h-16 sm:h-[72px] shrink-0">
          <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shrink-0">
            <img src="/koombo-logo.png" alt="Koombo" className="w-full h-full object-contain p-1.5" />
          </div>
          <div className="leading-tight flex-1 min-w-0">
            <p className="font-display text-white font-semibold text-[17px]">Koombo</p>
            <p className="text-xs text-[#8FB9C6]">Connectors</p>
          </div>
          <button aria-label="Close menu" onClick={() => setNavOpen(false)} className="close-btn lg:hidden">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV.map((item, i) => (
            <button
              key={item.id}
              style={{ '--i': i } as React.CSSProperties}
              onClick={() => goTo(item.id)}
              className={`nav-link ${activeNav === item.id ? 'on' : ''}`}
              aria-current={activeNav === item.id ? 'page' : undefined}
            >
              <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
                <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
              </svg>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 shrink-0">
          <div className="side-card">
            <p className="text-xs text-[#8FB9C6]">Your referral code</p>
            <p className="mt-1 font-mono text-lg font-semibold text-white tracking-wider break-all">{connector.referralCode || 'N/A'}</p>
            <button onClick={handleCopyCode} className="mt-3 w-full rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-semibold py-2.5 transition-colors">
              {copied ? 'Copied' : 'Copy code'}
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[264px]">
        {/* Top bar */}
        <header className="topbar sticky top-0 z-30">
          <div className="px-3 sm:px-8 h-14 sm:h-[72px] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button aria-label="Open menu" aria-expanded={navOpen} onClick={() => setNavOpen(true)} className="icon-btn lg:hidden">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h10" /></svg>
              </button>
              <div className="flex items-center gap-2 lg:hidden min-w-0">
                <img src="/re.png" alt="Koombo" className="w-8 h-8 object-contain shrink-0" />
              </div>
              <h2 className="hidden lg:block font-display text-xl font-semibold truncate">Connector dashboard</h2>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex flex-col items-end leading-tight">
                  <span className="text-sm font-semibold truncate max-w-[150px]">{connector.fullName}</span>
                  <span className="text-[11px] t-mute flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--teal)]" /> Active connector
                  </span>
                </div>
                <div className="avatar">{initials}</div>
              </div>
            </div>
          </div>
        </header>

        <main className="main-pad px-4 sm:px-8 pt-4 sm:pt-8 max-w-[1280px] mx-auto space-y-4 sm:space-y-6 fade-main">
          {/* Greeting + quick actions */}
          <section id="overview" className="scroll-mt-20 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="font-display text-[1.65rem] sm:text-4xl font-semibold tracking-tight leading-tight break-words">Welcome back, {firstName}</h1>
              <p className="t-mute mt-1.5 text-sm sm:text-base max-w-xl">Bring businesses to Koombo and refer products. You earn {COMMISSION_RATE}% commission on what they sell.</p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:hidden">
              <button onClick={() => goTo('invite')} className="btn btn-purple">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                Invite a seller
              </button>
              <button onClick={() => goTo('earnings')} className="btn btn-teal-ghost">Withdraw</button>
            </div>
          </section>

          {/* Stats */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
            <StatCard title="Total earnings" value={`GH₵${earnings.toFixed(2)}`} subtitle={`${COMMISSION_RATE}% on seller sales`} icon="currency" tone="purple" />
            <StatCard title="Sellers recruited" value={Math.round(totalReferrals)} subtitle={`${activeSellerCount} active`} icon="users" tone="teal" />
            <StatCard title="This period" value={Math.round(referralsInRange)} subtitle={`Last ${timeRange}`} icon="chart" tone="purple" />
            <StatCard title="Recent activity" value={activity.length} subtitle="Signups and sales" icon="activity" tone="teal" />
          </div>

          {/* Commission + payout */}
          <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
            <section className="hero lg:col-span-2 rounded-3xl p-5 sm:p-8" aria-label="Commission information">
              <div className="hero-orb" aria-hidden />
              <div className="relative">
                <p className="text-[#CDB8F2] text-sm">Your commission rate</p>
                <div className="mt-1.5 flex items-end gap-3 sm:gap-4 flex-wrap">
                  <span className="font-display text-[4.25rem] sm:text-8xl font-bold leading-none tracking-tight">{COMMISSION_RATE}%</span>
                  <span className="pb-1 sm:pb-2 text-base sm:text-xl font-medium text-white/90 max-w-[16rem] leading-snug">on every sale, every time.</span>
                </div>
                <div className="mt-5 sm:mt-6 grid sm:grid-cols-2 gap-2.5 sm:gap-3">
                  <div className="hero-tile">
                    <div className="hero-icon">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01" /></svg>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-[15px]">Bring businesses</p>
                      <p className="text-[13px] sm:text-sm text-white/70 mt-0.5">Get {COMMISSION_RATE}% of every sale from businesses that join through your link.</p>
                    </div>
                  </div>
                  <div className="hero-tile">
                    <div className="hero-icon">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-[15px]">Refer products</p>
                      <p className="text-[13px] sm:text-sm text-white/70 mt-0.5">Get {COMMISSION_RATE}% when a product you referred is bought.</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="card p-5 sm:p-6 flex flex-col">
              <h3 className="font-display font-semibold text-lg">Next payout</h3>
              <div className="mt-3 sm:mt-4 flex items-end justify-between gap-2 flex-wrap">
                <span className="font-display text-3xl font-semibold tabular-nums">GH₵{earnings.toFixed(2)}</span>
                <span className="text-sm t-mute mb-1">of GH₵{PAYOUT_THRESHOLD.toLocaleString()}</span>
              </div>
              <div className="track mt-4">
                <div className="fill" style={{ width: `${payoutProgress}%` }} />
              </div>
              <p className="text-sm t-mute mt-3 sm:mt-4">
                {payoutRemaining > 0 ? (
                  <>
                    <span className="font-semibold t-ink">GH₵{payoutRemaining.toFixed(2)}</span> more to reach the minimum payout.
                  </>
                ) : (
                  'You’ve reached the minimum payout.'
                )}
              </p>
              <div className="mt-auto pt-4 sm:pt-5">
                <button onClick={() => goTo('earnings')} className="btn btn-teal-ghost w-full">View ledger</button>
              </div>
            </div>
          </div>

          {/* Wallet + chart (wallet first on phones so money is one scroll away) */}
          <div id="earnings" className="flex flex-col xl:grid xl:grid-cols-5 gap-4 sm:gap-6 scroll-mt-20">
            <div className="card order-2 xl:order-1 xl:col-span-3 p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-5">
                <div className="min-w-0">
                  <h3 className="font-display font-semibold text-lg">Referral overview</h3>
                  <p className="text-sm t-mute">
                    {hoverIdx !== null && pts[hoverIdx]
                      ? `${pts[hoverIdx].count} on ${new Date(pts[hoverIdx].date).toLocaleDateString()}`
                      : 'Touch or hover the chart to see daily numbers'}
                  </p>
                </div>
                <div className="seg self-stretch sm:self-auto" role="tablist" aria-label="Time range">
                  <span className="seg-pill" style={{ transform: `translateX(${RANGES.indexOf(timeRange) * 100}%)` }} />
                  {RANGES.map((range) => (
                    <button key={range} role="tab" aria-selected={timeRange === range} onClick={() => setTimeRange(range)} className={`seg-btn ${timeRange === range ? 'on' : ''}`}>
                      {range}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className="relative h-44 sm:h-64 w-full touch-pan-y"
                onPointerMove={handleChartMove}
                onPointerDown={handleChartMove}
                onPointerLeave={() => setHoverIdx(null)}
              >
                <svg key={timeRange} className="absolute inset-0 w-full h-full overflow-visible" viewBox="0 0 800 200" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0F7F96" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#0F7F96" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="lineStroke" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#5420A8" />
                      <stop offset="100%" stopColor="#0F7F96" />
                    </linearGradient>
                  </defs>
                  {[50, 110, 170].map((y) => (
                    <line key={y} x1="30" x2="770" y1={y} y2={y} stroke="rgba(11,58,74,0.1)" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
                  ))}
                  {areaPath && <path d={areaPath} fill="url(#areaFill)" className="area-in" />}
                  <path d={linePath} fill="none" stroke="url(#lineStroke)" strokeWidth="3" strokeLinecap="round" pathLength={1} className="line-draw" vectorEffect="non-scaling-stroke" />
                </svg>

                {/* Dots are real HTML elements so they stay perfectly round on every screen */}
                {pts.length <= 31 &&
                  pts.map((p, i) => (
                    <span
                      key={p.date + i}
                      className="chart-dot"
                      style={{ left: `${p.x / 8}%`, top: `${p.y / 2}%`, animationDelay: `${0.9 + i * 0.03}s` }}
                    />
                  ))}

                {hoverIdx !== null && pts[hoverIdx] && (
                  <>
                    <span className="chart-guide" style={{ left: `${pts[hoverIdx].x / 8}%`, top: `${pts[hoverIdx].y / 2}%` }} />
                    <span className="chart-dot on" style={{ left: `${pts[hoverIdx].x / 8}%`, top: `${pts[hoverIdx].y / 2}%`, animation: 'none', opacity: 1 }} />
                  </>
                )}

                <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs t-mute py-1 pointer-events-none">
                  <span>{maxCount}</span>
                  <span>0</span>
                </div>
                {!pts.length && <p className="absolute inset-0 flex items-center justify-center text-sm t-mute text-center px-6">No referrals in this period yet.</p>}
              </div>
            </div>

            <div className="card order-1 xl:order-2 xl:col-span-2 p-5 sm:p-6 flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm t-mute">Available for withdrawal</p>
                  <h3 className="font-display mt-1 text-[2rem] sm:text-3xl font-semibold tracking-tight break-words leading-none">{money(availableBalance)}</h3>
                </div>
                <span className="chip-count shrink-0">Min {money(minimumWithdrawal)}</span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <MiniStat label="Earned" value={money(ledgerSummary.totalEarned ?? 0)} tone="purple" />
                <MiniStat label="Pending" value={money(ledgerSummary.pending ?? 0)} tone="teal" />
                <MiniStat label="Withdrawn" value={money(ledgerSummary.totalWithdrawn ?? 0)} tone="purple" />
              </div>

              <div className="mt-5">
                <label htmlFor="withdrawal-amount" className="mb-2 block text-sm font-medium t-ink">Withdrawal amount (GHS)</label>
                <input
                  id="withdrawal-amount"
                  type="number"
                  inputMode="decimal"
                  min={minimumWithdrawal}
                  step="0.01"
                  value={withdrawalAmount}
                  onChange={(event) => setWithdrawalAmount(event.target.value)}
                  className="field"
                  placeholder={String(minimumWithdrawal)}
                />
                <p className="mt-2 text-xs t-mute">{remainingToMinimum > 0 ? `${money(remainingToMinimum)} remaining before you can withdraw.` : 'You can withdraw now.'}</p>
              </div>
              <button type="button" onClick={handleWithdrawalRequest} disabled={withdrawing || availableBalance < minimumWithdrawal} className="btn btn-purple w-full mt-4">
                {withdrawing ? 'Requesting…' : 'Request withdrawal'}
              </button>
              {withdrawalMessage && <p className="mt-3 text-sm text-[var(--pu)]" role="status">{withdrawalMessage}</p>}
            </div>
          </div>

          {/* Invite */}
          <section id="invite" className="card p-5 sm:p-6 scroll-mt-20">
            <div className="grid gap-4 sm:gap-6 lg:grid-cols-[1fr_auto] lg:items-start">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight">Invite a seller</h3>
                <p className="mt-1.5 text-sm t-mute max-w-2xl">Anyone who signs up with your link stays attributed to you, so you earn {COMMISSION_RATE}% on their sales.</p>
              </div>
              <div className="code-box">
                <div className="min-w-0">
                  <p className="text-xs t-mute">Referral code</p>
                  <code className="font-mono text-xl sm:text-2xl font-semibold tracking-[0.12em] sm:tracking-[0.16em] break-all">{connector.referralCode || 'N/A'}</code>
                </div>
                <button onClick={handleCopyCode} className={`${copied ? 'btn-done' : 'btn-teal-ghost'} btn`}>{copied ? 'Copied' : 'Copy'}</button>
              </div>
            </div>

            {sellerInviteLink ? (
              <div className="mt-4 sm:mt-5 space-y-3 sm:space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input readOnly aria-label="Invite link" value={sellerInviteLink} className="field font-mono text-sm flex-1 min-w-0" />
                  <button onClick={handleCopyInviteLink} className={`${linkCopied ? 'btn-done' : 'btn-teal-ghost'} btn sm:w-auto w-full`}>
                    {linkCopied ? 'Copied' : 'Copy link'}
                  </button>
                </div>
                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:flex gap-3">
                  <a href={whatsappSellerLink} target="_blank" rel="noreferrer" className="btn btn-purple sm:w-auto">Send on WhatsApp</a>
                  <button type="button" onClick={shareSellerInvite} className="btn btn-teal sm:w-auto">Share to another app</button>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-[var(--line)] bg-[var(--teal-soft)] p-4 text-sm t-ink">
                Your referral code isn’t available yet. Refresh the page or sign in again.
              </div>
            )}
          </section>

          {/* Merch */}
          <section id="merch" className="merch rounded-3xl p-5 sm:p-8 scroll-mt-20" aria-label="Koombo merch rewards">
            <div className="relative grid gap-6 sm:gap-8 md:grid-cols-[minmax(0,320px)_1fr] items-center">
              <div>
                <div className="shirt-stage">
                  <div className="shirt-glow" />
                  <div key={merchItem} className="swap w-full h-full">
                    <MerchArt id={merchItem} locked={!isMerchUnlocked} />
                  </div>
                  {!isMerchUnlocked && (
                    <span className="lock-chip">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4" /></svg>
                      Locked
                    </span>
                  )}
                </div>
                <div className="thumbs" role="tablist" aria-label="Merch items">
                  {MERCH_ITEMS.map((item) => (
                    <button key={item.id} role="tab" aria-selected={merchItem === item.id} onClick={() => setMerchItem(item.id)} className={`thumb ${merchItem === item.id ? 'on' : ''}`}>
                      <span className="thumb-art"><MerchArt id={item.id} locked={false} /></span>
                      <span className="text-xs font-semibold">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-display text-[1.6rem] sm:text-4xl font-semibold tracking-tight leading-tight text-white">Recruit {MERCH_GOAL} sellers, unlock the full Koombo gear set.</h3>
                <p className="text-white/70 mt-3 max-w-lg text-sm sm:text-base">Every seller who signs up with your link counts. Hit {MERCH_GOAL} and we’ll send you a tee, a cap and a mug, all free.</p>

                <div className="flex flex-wrap gap-2 mt-4">
                  {MERCH_ITEMS.map((item) => (
                    <span key={item.id} className="inc-chip">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.6} d="M5 13l4 4L19 7" /></svg>
                      {item.label}
                    </span>
                  ))}
                </div>

                <div className="mt-5 sm:mt-6">
                  <div className="flex justify-between text-sm mb-2 text-white">
                    <span className="font-semibold tabular-nums">{Math.min(currentSellers, MERCH_GOAL)} / {MERCH_GOAL} sellers</span>
                    <span className="text-white/70">{isMerchUnlocked ? 'Unlocked' : `${MERCH_GOAL - currentSellers} to go`}</span>
                  </div>
                  <div className="steps" role="progressbar" aria-valuemin={0} aria-valuemax={MERCH_GOAL} aria-valuenow={Math.min(currentSellers, MERCH_GOAL)}>
                    {Array.from({ length: MERCH_GOAL }).map((_, i) => (
                      <span key={i} className={i < currentSellers ? 'on' : ''} style={{ transitionDelay: `${i * 90}ms` }} />
                    ))}
                  </div>
                </div>

                <div className="mt-5 sm:mt-6">
                  {isMerchUnlocked ? (
                    <button className="btn btn-teal w-full sm:w-auto">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d="M5 13l4 4L19 7" /></svg>
                      Claim your free gear
                    </button>
                  ) : (
                    <button type="button" onClick={() => goTo('invite')} className="btn btn-teal w-full sm:w-auto">
                      Invite more sellers
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Recent referrals */}
          <section id="referrals" className="card p-4 sm:p-6 scroll-mt-20">
            <div className="flex items-center justify-between mb-3 sm:mb-5 gap-3">
              <h3 className="font-display font-semibold text-lg">Recent referrals</h3>
              <span className="chip-count shrink-0">{activity.length} entries</span>
            </div>

            {/* Phones: one compact row per referral, nothing to scroll sideways */}
            {activity.length > 0 && (
              <ul className="sm:hidden">
                {activity.map((item, idx) => {
                  const ok = ['active', 'approved', 'verified'].includes(String(item.status || '').toLowerCase());
                  return (
                    <li key={item.id || `${item.name}-${idx}`} className="m-row">
                      <span className="row-avatar">{(item.name || 'S').charAt(0).toUpperCase()}</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[15px] truncate">{item.name || 'Seller'}</p>
                        <p className="text-xs t-mute mt-0.5">
                          {item.type === 'seller_signup' ? 'Signup' : 'Referral'} · {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '—'}
                        </p>
                      </div>
                      <span className={`status shrink-0 ${ok ? 'ok' : ''}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {item.status || 'Pending'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Tablet and desktop table */}
            {activity.length > 0 && (
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[560px]">
                  <thead>
                    <tr className="border-b border-[var(--line)] text-sm t-mute">
                      <th className="pb-3 font-medium">Seller or business</th>
                      <th className="pb-3 font-medium text-right">Status</th>
                      <th className="pb-3 font-medium text-right">Type</th>
                      <th className="pb-3 font-medium text-right">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activity.map((item, idx) => {
                      const ok = ['active', 'approved', 'verified'].includes(String(item.status || '').toLowerCase());
                      return (
                        <tr key={item.id || `${item.name}-${idx}`} className="row">
                          <td className="py-4 pr-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="row-avatar">{(item.name || 'S').charAt(0).toUpperCase()}</span>
                              <span className="font-medium truncate">{item.name || 'Seller'}</span>
                            </div>
                          </td>
                          <td className="py-4 text-right">
                            <span className={`status ${ok ? 'ok' : ''}`}>
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              {item.status || 'Pending'}
                            </span>
                          </td>
                          <td className="py-4 text-right t-mute">{item.type === 'seller_signup' ? 'Signup' : 'Referral'}</td>
                          <td className="py-4 pl-3 text-right t-mute text-sm whitespace-nowrap">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {!activity.length && (
              <p className="py-8 text-center text-sm t-mute">No referrals yet. Share your invite link to get your first seller.</p>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

/* ---------- Shared: logo print ----------
   The logo PNG is a purple disc on a black square (the disc is ~88% of the width).
   Clipping the image to the disc means the black corners never show on the product. */
function LogoPrint({ id, cx, cy, r }: { id: string; cx: number; cy: number; r: number }) {
  const size = r * 2.268;
  return (
    <g>
      <clipPath id={id}>
        <circle cx={cx} cy={cy} r={r * 0.97} />
      </clipPath>
      <image href="/koombo-logo.png" x={cx - size / 2} y={cy - size / 2} width={size} height={size} clipPath={`url(#${id})`} preserveAspectRatio="xMidYMid meet" />
    </g>
  );
}

/* ---------- T-shirt: ivory cotton tee, screen-printed logo + wordmark ---------- */
function KoomboShirt({ locked }: { locked: boolean }) {
  const body =
    'M84 30 C70 34 54 40 34 52 L12 98 L50 116 L58 100 L58 212 C58 216 61 218 65 218 L175 218 C179 218 182 216 182 212 L182 100 L190 116 L228 98 L206 52 C186 40 170 34 156 30 C150 52 90 52 84 30 Z';
  return (
    <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={`shirt-svg ${locked ? 'is-locked' : ''}`} role="img" aria-label="Koombo t-shirt with logo">
      <defs>
        <linearGradient id="teeCloth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FBFAFD" />
          <stop offset="100%" stopColor="#E3E0EB" />
        </linearGradient>
        <linearGradient id="teeSides" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3A2A6B" stopOpacity="0.30" />
          <stop offset="18%" stopColor="#3A2A6B" stopOpacity="0.04" />
          <stop offset="50%" stopColor="#3A2A6B" stopOpacity="0" />
          <stop offset="82%" stopColor="#3A2A6B" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#3A2A6B" stopOpacity="0.32" />
        </linearGradient>
        <filter id="teeSoft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
        <filter id="teeGround" x="-30%" y="-100%" width="160%" height="300%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id="teeWeave" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0 0.35  0 0 0 0.9 -0.32" />
        </filter>
        <clipPath id="teeClip">
          <path d={body} />
        </clipPath>
      </defs>

      <ellipse cx="120" cy="223" rx="68" ry="6" fill="#000" opacity="0.4" filter="url(#teeGround)" />
      <path d={body} fill="url(#teeCloth)" stroke="#BDB8CC" strokeWidth="0.8" strokeLinejoin="round" />

      <g clipPath="url(#teeClip)">
        <rect width="240" height="240" fill="url(#teeSides)" />

        {/* seams: armholes, sleeve hems, bottom hem (stitched) */}
        <g stroke="#A9A3BD" strokeWidth="0.9" strokeDasharray="2.2 1.6" strokeLinecap="round" fill="none">
          <path d="M34 52 C46 70 54 88 58 100" />
          <path d="M206 52 C194 70 186 88 182 100" />
          <path d="M15 92 L53 110" />
          <path d="M225 92 L187 110" />
          <path d="M60 209 L180 209" />
        </g>

        {/* inside of the back neck */}
        <path d="M84 30 C90 52 150 52 156 30 C145 37 95 37 84 30 Z" fill="#CFCADB" />
        {/* ribbed collar */}
        <path d="M84 30 C90 52 150 52 156 30 L158 31 C152 62 88 62 82 31 Z" fill="#ECE9F3" stroke="#B9B3CB" strokeWidth="0.7" strokeLinejoin="round" />
        <path d="M85 33 C92 56 148 56 155 33" stroke="#CBC5DA" strokeWidth="0.7" fill="none" strokeDasharray="1.2 1.4" />

        {/* print */}
        <g opacity="0.97">
          <LogoPrint id="teeLogo" cx={120} cy={104} r={23} />
          <text x="120" y="143" textAnchor="middle" fill="#5420A8" fontSize="9.5" fontWeight="700" letterSpacing="4.5" fontFamily="'Figtree', system-ui, sans-serif">KOOMBO</text>
        </g>

        {/* cloth folds drawn over the print so it sits in the fabric */}
        <g filter="url(#teeSoft)" fill="none" strokeLinecap="round">
          <path d="M66 160 C98 170 140 162 176 180" stroke="#3A2A6B" strokeOpacity="0.07" strokeWidth="12" />
          <path d="M61 106 C74 132 80 152 76 186" stroke="#3A2A6B" strokeOpacity="0.12" strokeWidth="6" />
          <path d="M179 106 C168 130 160 152 166 192" stroke="#3A2A6B" strokeOpacity="0.12" strokeWidth="6" />
          <path d="M100 124 C108 152 104 182 112 208" stroke="#fff" strokeOpacity="0.55" strokeWidth="8" />
          <path d="M146 130 C142 156 148 184 142 206" stroke="#fff" strokeOpacity="0.35" strokeWidth="6" />
          <path d="M40 60 C60 52 80 44 96 38" stroke="#fff" strokeOpacity="0.5" strokeWidth="6" />
        </g>

        {/* cotton weave */}
        <rect width="240" height="240" filter="url(#teeWeave)" style={{ mixBlendMode: 'multiply' }} opacity="0.55" />
      </g>
    </svg>
  );
}

/* ---------- Merch art switcher ---------- */
function MerchArt({ id, locked }: { id: MerchId; locked: boolean }) {
  if (id === 'cap') return <KoomboCap locked={locked} />;
  if (id === 'mug') return <KoomboMug locked={locked} />;
  return <KoomboShirt locked={locked} />;
}

/* ---------- Cap: teal twill, structured front with embroidered logo ---------- */
function KoomboCap({ locked }: { locked: boolean }) {
  const crown = 'M40 150 C34 84 72 40 120 40 C168 40 206 84 200 150 C166 174 74 174 40 150 Z';
  const brim = 'M40 150 C74 174 166 174 200 150 C218 184 186 218 120 218 C54 218 22 184 40 150 Z';
  return (
    <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={`shirt-svg ${locked ? 'is-locked' : ''}`} role="img" aria-label="Koombo cap with logo">
      <defs>
        <radialGradient id="capCrown" cx="0.36" cy="0.28" r="0.95">
          <stop offset="0%" stopColor="#22A9C2" />
          <stop offset="50%" stopColor="#0F7F96" />
          <stop offset="100%" stopColor="#07414F" />
        </radialGradient>
        <linearGradient id="capSides" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#031E27" stopOpacity="0.45" />
          <stop offset="22%" stopColor="#031E27" stopOpacity="0" />
          <stop offset="78%" stopColor="#031E27" stopOpacity="0" />
          <stop offset="100%" stopColor="#031E27" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id="capBrimTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0A5666" />
          <stop offset="35%" stopColor="#0F7F96" />
          <stop offset="100%" stopColor="#0B6479" />
        </linearGradient>
        <filter id="capSoft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
        <filter id="capGround" x="-30%" y="-100%" width="160%" height="300%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id="capTwill" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.3 0.35" numOctaves="2" seed="9" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.02  0 0 0 0 0.12  0 0 0 0 0.16  0 0 0 0.9 -0.3" />
        </filter>
        <clipPath id="capCrownClip">
          <path d={crown} />
        </clipPath>
        <clipPath id="capBrimClip">
          <path d={brim} />
        </clipPath>
      </defs>

      <ellipse cx="120" cy="222" rx="84" ry="7" fill="#000" opacity="0.4" filter="url(#capGround)" />

      {/* brim */}
      <path d={brim} fill="url(#capBrimTop)" stroke="#06303B" strokeOpacity="0.6" strokeWidth="1" strokeLinejoin="round" />
      <g clipPath="url(#capBrimClip)">
        {[0, 9, 18, 27].map((dy) => (
          <path key={dy} d="M44 158 C76 184 164 184 196 158" transform={`translate(0 ${dy})`} stroke="#052F3A" strokeOpacity="0.55" strokeWidth="0.9" strokeDasharray="2 1.5" fill="none" />
        ))}
        {/* shadow cast by the crown onto the brim */}
        <path d="M44 154 C76 176 164 176 196 154 L194 168 C160 182 80 182 46 168 Z" fill="#021A22" opacity="0.3" filter="url(#capSoft)" />
        <rect width="240" height="240" filter="url(#capTwill)" style={{ mixBlendMode: 'multiply' }} opacity="0.5" />
      </g>

      {/* crown */}
      <path d={crown} fill="url(#capCrown)" stroke="#06303B" strokeOpacity="0.55" strokeWidth="1" strokeLinejoin="round" />
      <g clipPath="url(#capCrownClip)">
        <rect width="240" height="240" fill="url(#capSides)" />

        {/* panel seams (stitched) */}
        <g stroke="#052F3A" strokeOpacity="0.6" strokeWidth="1" fill="none">
          <path d="M120 40 C88 70 78 110 80 160" />
          <path d="M120 40 C152 70 162 110 160 160" />
        </g>
        <g stroke="#7FD3E3" strokeOpacity="0.35" strokeWidth="0.7" strokeDasharray="1.6 1.6" fill="none">
          <path d="M121.5 41 C90 71 80 111 82 160" />
          <path d="M118.5 41 C150 71 160 111 158 160" />
        </g>

        {/* crown-to-brim stitching */}
        <path d="M42 145 C76 168 164 168 198 145" stroke="#052F3A" strokeOpacity="0.55" strokeWidth="0.9" strokeDasharray="2 1.5" fill="none" />

        <rect width="240" height="240" filter="url(#capTwill)" style={{ mixBlendMode: 'multiply' }} opacity="0.55" />

        {/* embroidered logo with raised edge */}
        <circle cx="121" cy="103" r="22.5" fill="#021A22" opacity="0.4" filter="url(#capSoft)" />
        <LogoPrint id="capLogo" cx={120} cy={101} r={22} />
        <circle cx="120" cy="101" r="21.5" stroke="#fff" strokeOpacity="0.22" strokeWidth="0.8" strokeDasharray="1.6 1.2" fill="none" />
        <g fontFamily="'Figtree', system-ui, sans-serif" fontSize="8.5" fontWeight="700" letterSpacing="4" textAnchor="middle">
          <text x="120.6" y="141.6" fill="#021A22" opacity="0.5">KOOMBO</text>
          <text x="120" y="141" fill="#F2FBFD">KOOMBO</text>
        </g>

        {/* highlights */}
        <path d="M76 70 C88 54 104 46 118 44" stroke="#fff" strokeOpacity="0.4" strokeWidth="6" strokeLinecap="round" filter="url(#capSoft)" fill="none" />
      </g>

      {/* eyelets + button */}
      {[99, 141].map((x) => (
        <g key={x}>
          <circle cx={x} cy={60} r="2.6" fill="#042630" />
          <circle cx={x} cy={60} r="2.6" stroke="#7FD3E3" strokeOpacity="0.5" strokeWidth="0.7" />
        </g>
      ))}
      <circle cx="120" cy="41" r="5" fill="#0A5C6E" stroke="#052F3A" strokeOpacity="0.6" strokeWidth="0.8" />
      <ellipse cx="118.6" cy="39.6" rx="2" ry="1.4" fill="#fff" opacity="0.5" />
    </svg>
  );
}

/* ---------- Mug: glossy ivory ceramic, purple inside, printed logo + wordmark ---------- */
function KoomboMug({ locked }: { locked: boolean }) {
  const body = 'M56 66 V194 C56 208 84 218 116 218 C148 218 176 208 176 194 V66 Z';
  return (
    <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={`shirt-svg ${locked ? 'is-locked' : ''}`} role="img" aria-label="Koombo mug with logo">
      <defs>
        <linearGradient id="mugCeramic" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#B9B4CA" />
          <stop offset="12%" stopColor="#E6E3EF" />
          <stop offset="34%" stopColor="#FFFFFF" />
          <stop offset="62%" stopColor="#F1EFF6" />
          <stop offset="86%" stopColor="#CBC6DA" />
          <stop offset="100%" stopColor="#A29DB5" />
        </linearGradient>
        <linearGradient id="mugCurve" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2A1B5C" stopOpacity="0.3" />
          <stop offset="22%" stopColor="#2A1B5C" stopOpacity="0" />
          <stop offset="68%" stopColor="#2A1B5C" stopOpacity="0" />
          <stop offset="90%" stopColor="#2A1B5C" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#2A1B5C" stopOpacity="0.34" />
        </linearGradient>
        <linearGradient id="mugInside" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2B0F66" />
          <stop offset="100%" stopColor="#5420A8" />
        </linearGradient>
        <filter id="mugSoft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <filter id="mugGround" x="-30%" y="-100%" width="160%" height="300%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <clipPath id="mugClip">
          <path d={body} />
        </clipPath>
      </defs>

      <ellipse cx="120" cy="223" rx="66" ry="7" fill="#000" opacity="0.42" filter="url(#mugGround)" />

      {/* handle (behind the body) */}
      <path d="M172 90 C214 84 218 166 168 170" stroke="#BEB9CF" strokeWidth="14" strokeLinecap="round" fill="none" />
      <path d="M172 90 C214 84 218 166 168 170" stroke="#F3F1F8" strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M176 92 C208 88 211 158 170 164" stroke="#fff" strokeOpacity="0.9" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M169 98 C196 96 200 152 168 158" stroke="#9D98B2" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* body */}
      <path d={body} fill="url(#mugCeramic)" />
      <g clipPath="url(#mugClip)">
        {/* print, narrowed slightly so it appears to wrap the cylinder */}
        <g transform="translate(112 0) scale(0.94 1) translate(-112 0)">
          <LogoPrint id="mugLogo" cx={112} cy={124} r={26} />
          <text x="112" y="172" textAnchor="middle" fill="#5420A8" fontSize="9.5" fontWeight="700" letterSpacing="4.5" fontFamily="'Figtree', system-ui, sans-serif">KOOMBO</text>
        </g>
        <rect x="56" y="66" width="120" height="160" fill="url(#mugCurve)" />
        {/* gloss */}
        <rect x="74" y="76" width="7" height="122" rx="3.5" fill="#fff" opacity="0.85" filter="url(#mugSoft)" />
        <rect x="86" y="80" width="2.5" height="104" rx="1.2" fill="#fff" opacity="0.6" />
        <rect x="152" y="80" width="4" height="110" rx="2" fill="#fff" opacity="0.28" filter="url(#mugSoft)" />
        {/* foot ring shade */}
        <path d="M56 204 C60 214 86 220 116 220 C146 220 172 214 176 204" stroke="#7B7592" strokeOpacity="0.35" strokeWidth="3" fill="none" />
      </g>

      {/* rim and inside */}
      <ellipse cx="116" cy="66" rx="60" ry="12" fill="#F6F4FA" stroke="#C9C4D8" strokeWidth="0.9" />
      <ellipse cx="116" cy="67" rx="53" ry="9.5" fill="url(#mugInside)" />
      <path d="M68 66 C84 60 148 60 164 66" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <path d="M72 70 C92 77 140 77 160 70" stroke="#7A45D6" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/* ---------- Small stats ---------- */
function MiniStat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className={`mini ${tone}`}>
      <p className="text-[11px] sm:text-xs t-mute">{label}</p>
      <p className="mt-0.5 text-[12px] sm:text-sm font-semibold t-ink tabular-nums break-words leading-snug">{value}</p>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon, tone }: { title: string; value: string | number; subtitle: string; icon: string; tone: 'purple' | 'teal' }) {
  const icons: Record<string, React.ReactNode> = {
    currency: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
    users: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />,
    chart: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />,
    activity: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M13 10V3L4 14h7v7l9-11h-7z" />,
  };
  return (
    <div className="card stat p-3.5 sm:p-5">
      <div className="flex items-center gap-2.5">
        <div className={`stat-icon ${tone}`}>
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">{icons[icon]}</svg>
        </div>
        <p className="text-[13px] sm:text-sm font-semibold t-ink leading-tight min-w-0">{title}</p>
      </div>
      <h4 className="stat-val font-display font-semibold tracking-tight tabular-nums mt-3 sm:mt-4">{value}</h4>
      <p className="text-xs t-mute mt-1 truncate">{subtitle}</p>
    </div>
  );
}

/* ---------- Error shell ---------- */
function ErrorShell({ title, message, action }: { title: string; message: string; action?: React.ReactNode }) {
  return (
    <div className="kd min-h-screen flex items-center justify-center p-4">
      <Styles />
      <div className="card rounded-3xl p-6 sm:p-10 max-w-md w-full text-center pop-in">
        <div className="w-14 h-14 rounded-2xl bg-[var(--teal-soft)] border border-[var(--line)] flex items-center justify-center mx-auto mb-5 text-[var(--teal)]">
          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
        </div>
        <h2 className="font-display text-2xl font-semibold mb-2 tracking-tight">{title}</h2>
        <p className="t-mute text-sm mb-8 leading-relaxed">{message}</p>
        {action}
      </div>
    </div>
  );
}

/* ---------- Styles ---------- */
function Styles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=Figtree:wght@400;500;600;700&display=swap');

      .kd {
        --ink: #0B3A4A;
        --ink-2: #4A6F7D;
        --teal: #0F7F96;
        --teal-d: #0A5C6E;
        --teal-soft: #E4F4F7;
        --purple: #5420A8;
        --pu: #5420A8;
        --pu-d: #35106F;
        --pu-soft: #F3EDFC;
        --line: #DCE8EC;
        --bg: #F4F9FA;
        background: var(--bg);
        color: var(--ink);
        font-family: 'Figtree', system-ui, -apple-system, 'Segoe UI', sans-serif;
        overflow-x: clip;
        -webkit-text-size-adjust: 100%;
      }
      .kd *, .kd *::before, .kd *::after { box-sizing: border-box; }
      .kd .font-display { font-family: 'Bricolage Grotesque', 'Figtree', system-ui, sans-serif; }
      .t-ink { color: var(--ink); }
      .t-mute { color: var(--ink-2); }
      .main-pad { padding-bottom: calc(2rem + env(safe-area-inset-bottom)); }

      @keyframes popIn { from { opacity: 0; transform: scale(.94) translateY(-6px); } to { opacity: 1; transform: none; } }
      @keyframes swapIn { from { opacity: 0; transform: translateY(12px) scale(.92); } to { opacity: 1; transform: none; } }
      @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
      @keyframes drawLine { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes floatY { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
      @keyframes pageIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
      @keyframes navIn { from { opacity: 0; transform: translateX(-14px); } to { opacity: 1; transform: none; } }

      .fade-main { animation: pageIn .6s cubic-bezier(.16,1,.3,1) both; }
      .pop-in { animation: popIn .4s cubic-bezier(.16,1,.3,1) both; }
      .swap { animation: swapIn .5s cubic-bezier(.34,1.4,.64,1) both; }
      .toast { background: var(--teal-d); color: #fff; box-shadow: 0 16px 40px -12px rgba(10,92,110,.55); }
      html { scroll-behavior: smooth; }

      /* Sidebar + mobile drawer */
      .side { width: 264px; height: 100vh; height: 100dvh; background: linear-gradient(180deg, #0B3A4A 0%, #082B38 100%); }
      .scrim { position: fixed; inset: 0; z-index: 40; background: rgba(8,43,56,.55); backdrop-filter: blur(3px); -webkit-backdrop-filter: blur(3px); opacity: 0; pointer-events: none; transition: opacity .3s ease; }
      .scrim.show { opacity: 1; pointer-events: auto; }
      .close-btn { width: 40px; height: 40px; display: inline-flex; align-items: center; justify-content: center; border-radius: 12px; color: #fff; background: rgba(255,255,255,.1); transition: background .2s, transform .3s; flex-shrink: 0; }
      .close-btn:hover { background: rgba(255,255,255,.2); transform: rotate(90deg); }

      .nav-link { width: 100%; display: flex; align-items: center; gap: .75rem; padding: .75rem .9rem; border-radius: 12px; color: #A9CBD5; font-size: .92rem; font-weight: 500; text-align: left; transition: background .2s, color .2s; }
      .nav-link:hover { background: rgba(255,255,255,.07); color: #fff; }
      .nav-link.on { background: var(--pu); color: #fff; box-shadow: 0 8px 20px -10px rgba(84,32,168,.9); }
      .side-card { border-radius: 16px; padding: 1rem; background: rgba(15,127,150,.22); border: 1px solid rgba(94,196,214,.25); }

      @media (max-width: 1023px) {
        .side {
          width: min(300px, 84vw);
          transform: translateX(-100%);
          visibility: hidden;
          box-shadow: none;
          padding-bottom: env(safe-area-inset-bottom);
          transition: transform .38s cubic-bezier(.32,.72,0,1), box-shadow .38s, visibility 0s linear .38s;
          will-change: transform;
        }
        .side.open {
          transform: none;
          visibility: visible;
          box-shadow: 24px 0 60px -20px rgba(0,0,0,.55);
          transition: transform .38s cubic-bezier(.32,.72,0,1), box-shadow .38s, visibility 0s;
        }
        .side.open .nav-link { animation: navIn .42s cubic-bezier(.32,.72,0,1) both; animation-delay: calc(var(--i) * 45ms + 120ms); }
      }
      @media (min-width: 1024px) { .side { transform: none; visibility: visible; } }

      /* Top bar */
      .topbar { background: rgba(244,249,250,.88); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border-bottom: 1px solid var(--line); padding-top: env(safe-area-inset-top); }
      .icon-btn { width: 40px; height: 40px; display: inline-flex; align-items: center; justify-content: center; border-radius: 12px; color: var(--ink); background: #fff; border: 1px solid var(--line); transition: background .2s, border-color .2s, color .2s; flex-shrink: 0; }
      .icon-btn:hover { background: var(--teal-soft); border-color: var(--teal); color: var(--teal-d); }
      .avatar { width: 38px; height: 38px; border-radius: 9999px; display: flex; align-items: center; justify-content: center; font-weight: 700; color: #fff; background: linear-gradient(135deg, var(--pu), var(--teal)); flex-shrink: 0; }

      /* Cards */
      .card { background: #fff; border: 1px solid var(--line); border-radius: 20px; box-shadow: 0 1px 2px rgba(11,58,74,.04), 0 10px 24px -20px rgba(11,58,74,.28); min-width: 0; }
      .stat { position: relative; overflow: hidden; }
      .stat::before { content: ''; position: absolute; left: 0; top: 14px; bottom: 14px; width: 3px; border-radius: 0 3px 3px 0; background: var(--pu); }
      .stat:nth-child(even)::before { background: var(--teal); }
      .stat-val { font-size: clamp(1.15rem, 5.4vw, 1.9rem); line-height: 1.1; overflow-wrap: anywhere; }
      .stat-icon { width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
      .stat-icon svg { width: 18px; height: 18px; }
      .stat-icon.purple { background: var(--pu-soft); color: var(--pu); }
      .stat-icon.teal { background: var(--teal-soft); color: var(--teal); }
      .mini { border-radius: 12px; padding: .55rem .6rem; min-width: 0; }
      .mini.purple { background: var(--pu-soft); }
      .mini.teal { background: var(--teal-soft); }

      /* Buttons */
      .btn { display: inline-flex; align-items: center; justify-content: center; gap: .5rem; padding: .75rem 1.25rem; min-height: 46px; border-radius: 12px; font-size: .9rem; font-weight: 600; cursor: pointer; text-align: center; transition: transform .2s, background .2s, box-shadow .2s, border-color .2s; }
      .btn:active { transform: scale(.97); }
      .btn:disabled { cursor: not-allowed; background: #CBDDE3; color: #fff; box-shadow: none; }
      .btn-purple { background: var(--pu); color: #fff; box-shadow: 0 8px 20px -10px rgba(84,32,168,.8); }
      .btn-purple:hover:not(:disabled) { background: var(--pu-d); }
      .btn-teal { background: var(--teal); color: #fff; box-shadow: 0 8px 20px -10px rgba(15,127,150,.8); }
      .btn-teal:hover:not(:disabled) { background: var(--teal-d); }
      .btn-teal-ghost { background: #fff; color: var(--teal-d); border: 1px solid #B9DCE4; }
      .btn-teal-ghost:hover { background: var(--teal-soft); border-color: var(--teal); }
      .btn-done { background: var(--teal-soft); color: var(--teal-d); border: 1px solid #B9DCE4; }
      button:focus-visible, a:focus-visible, input:focus-visible { outline: 2px solid var(--pu); outline-offset: 2px; }

      /* font-size 16px stops iOS Safari zooming into inputs */
      .field { width: 100%; border-radius: 12px; border: 1px solid var(--line); background: #fff; padding: .75rem 1rem; font-size: 1rem; color: var(--ink); outline: none; transition: border-color .2s, box-shadow .2s; }
      .field:focus { border-color: var(--pu); box-shadow: 0 0 0 4px rgba(84,32,168,.12); }
      .code-box { display: flex; align-items: center; gap: 1rem; justify-content: space-between; border-radius: 16px; border: 1px dashed #A9DCE4; background: var(--teal-soft); padding: .8rem 1rem; min-width: 0; }

      /* Hero */
      .hero { position: relative; overflow: hidden; color: #fff; background: linear-gradient(135deg, #5420A8 0%, #35106F 100%); box-shadow: 0 24px 50px -28px rgba(53,16,111,.7); }
      .hero-orb { position: absolute; right: -90px; top: -90px; width: 320px; height: 320px; border-radius: 9999px; background: radial-gradient(circle, rgba(20,160,184,.65), rgba(20,160,184,0) 68%); pointer-events: none; }
      .hero-tile { display: flex; gap: .8rem; padding: .9rem; border-radius: 16px; background: rgba(255,255,255,.09); border: 1px solid rgba(255,255,255,.16); }
      .hero-icon { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; background: var(--teal); color: #fff; }

      /* Segmented control */
      .seg { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); background: var(--teal-soft); border-radius: 12px; padding: 4px; }
      .seg-pill { position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc((100% - 8px) / 3); background: var(--pu); border-radius: 9px; transition: transform .4s cubic-bezier(.34,1.4,.64,1); }
      .seg-btn { position: relative; z-index: 1; padding: .5rem 1rem; font-size: .8rem; font-weight: 700; color: var(--ink-2); transition: color .25s; }
      .seg-btn.on { color: #fff; }

      /* Chart */
      .line-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: drawLine 1.6s .2s cubic-bezier(.65,0,.35,1) forwards; }
      .area-in { opacity: 0; animation: fadeIn 1s 1s forwards; }
      .chart-dot { position: absolute; width: 10px; height: 10px; box-sizing: border-box; border-radius: 9999px; background: var(--pu); border: 2px solid #fff; transform: translate(-50%, -50%); pointer-events: none; opacity: 0; animation: fadeIn .4s forwards; transition: transform .2s; }
      .chart-dot.on { transform: translate(-50%, -50%) scale(1.6); }
      .chart-guide { position: absolute; bottom: 5%; width: 1px; background: rgba(84,32,168,.35); transform: translateX(-50%); pointer-events: none; }

      .track { height: 12px; border-radius: 9999px; background: var(--teal-soft); overflow: hidden; }
      .fill { height: 100%; border-radius: 9999px; background: linear-gradient(90deg, var(--pu), var(--teal)); transition: width 1.2s cubic-bezier(.16,1,.3,1); }

      /* Merch */
      .merch { position: relative; overflow: hidden; background: linear-gradient(135deg, #0B3A4A 0%, #0A5C6E 55%, #35106F 130%); box-shadow: 0 24px 50px -28px rgba(11,58,74,.7); }
      .shirt-stage { position: relative; display: flex; align-items: center; justify-content: center; aspect-ratio: 1; max-width: 320px; margin: 0 auto; width: 100%; }
      .shirt-glow { position: absolute; inset: 10%; border-radius: 9999px; background: radial-gradient(circle, rgba(255,255,255,.28), rgba(94,196,214,.18) 55%, transparent 72%); filter: blur(10px); }
      .shirt-svg { position: relative; width: 100%; height: 100%; animation: floatY 6s ease-in-out infinite; filter: drop-shadow(0 18px 22px rgba(0,0,0,.35)); transition: filter .6s; }
      .shirt-svg.is-locked { filter: drop-shadow(0 18px 22px rgba(0,0,0,.35)) grayscale(.65) opacity(.75); }
      .lock-chip { position: absolute; bottom: 4%; display: inline-flex; align-items: center; gap: .35rem; padding: .35rem .8rem; border-radius: 9999px; font-size: .75rem; font-weight: 600; background: rgba(255,255,255,.95); color: var(--teal-d); }
      .thumbs { display: grid; grid-template-columns: repeat(3, 1fr); gap: .6rem; margin-top: 1rem; max-width: 320px; margin-left: auto; margin-right: auto; }
      .thumb { display: flex; flex-direction: column; align-items: center; gap: .15rem; padding: .5rem .25rem; border-radius: 16px; background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.16); color: #D7F1F6; transition: border-color .25s, background .25s; }
      .thumb:hover { background: rgba(255,255,255,.14); }
      .thumb.on { border-color: #5EC4D6; background: rgba(94,196,214,.18); color: #fff; }
      .thumb-art { display: block; width: 48px; height: 48px; }
      .thumb .shirt-svg { animation: none; filter: none; }
      .inc-chip { display: inline-flex; align-items: center; gap: .35rem; padding: .3rem .75rem; border-radius: 9999px; font-size: .8rem; font-weight: 600; background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.2); color: #D7F1F6; }
      .steps { display: grid; grid-template-columns: repeat(10, 1fr); gap: 5px; }
      .steps span { height: 14px; border-radius: 6px; background: rgba(255,255,255,.16); transition: background .5s, transform .5s cubic-bezier(.34,1.56,.64,1); }
      .steps span.on { background: #5EC4D6; transform: scaleY(1.25); }

      /* Table + mobile list */
      .row { border-bottom: 1px solid #EDF4F6; transition: background .2s; }
      .row:hover { background: var(--teal-soft); }
      .m-row { display: flex; align-items: center; gap: .75rem; padding: .8rem 0; border-bottom: 1px solid #EDF4F6; }
      .m-row:last-child { border-bottom: 0; padding-bottom: .2rem; }
      .row-avatar { width: 36px; height: 36px; border-radius: 9999px; background: var(--pu-soft); color: var(--pu); display: flex; align-items: center; justify-content: center; font-size: .8rem; font-weight: 700; flex-shrink: 0; }
      .status { display: inline-flex; align-items: center; gap: .4rem; border-radius: 9999px; padding: .25rem .7rem; font-size: .75rem; font-weight: 600; background: var(--pu-soft); color: var(--pu); text-transform: capitalize; }
      .status.ok { background: var(--teal-soft); color: var(--teal-d); }
      .chip-count { font-size: .8rem; font-weight: 600; padding: .25rem .7rem; border-radius: 9999px; background: var(--teal-soft); color: var(--teal-d); white-space: nowrap; }

      .skeleton { background: linear-gradient(110deg, #E4F4F7 8%, #F3EDFC 18%, #E4F4F7 33%); background-size: 200% 100%; animation: shimmer 1.6s linear infinite; border-radius: 20px; }

      /* Phones */
      @media (max-width: 639px) {
        .icon-btn { width: 42px; height: 42px; }
        .avatar { width: 36px; height: 36px; font-size: .9rem; }
        .card { border-radius: 18px; }
        .hero-orb { width: 200px; height: 200px; right: -70px; top: -70px; }
        .hero-tile { padding: .8rem; gap: .7rem; }
        .hero-icon { width: 36px; height: 36px; border-radius: 10px; }
        .code-box { flex-wrap: wrap; }
        .code-box .btn { width: 100%; }
        .shirt-stage { max-width: 230px; }
        .thumbs { max-width: 260px; }
        .merch { border-radius: 22px; }
        .btn { padding: .7rem 1rem; }
        .seg-btn { padding: .55rem .8rem; }
      }

      @media (min-width: 640px) {
        .stat-icon { width: 40px; height: 40px; border-radius: 12px; }
        .stat-icon svg { width: 20px; height: 20px; }
        .mini { padding: .6rem .7rem; }
        .row-avatar { width: 32px; height: 32px; font-size: .75rem; }
        .hero-tile { padding: 1rem; gap: .9rem; }
        .hero-icon { width: 42px; height: 42px; }
      }

      @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; } html { scroll-behavior: auto; } }
    `}</style>
  );
}