'use client';

import React, { useEffect, useState } from 'react';

type Connector = { _id?: string; fullName?: string; referralCode?: string; email?: string; mobileMoneyNumber?: string; mobileMoneyNetwork?: string; minimumWithdrawalAmount?: number };
type AnalyticsPoint = { date: string; count: number };
type ActivityItem = { id: string; type: string; name: string; status?: string; createdAt?: string };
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
  const path = `/lister/connectors?ref=${encodeURIComponent(referralCode)}`;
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
    if (typeof document !== 'undefined') document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  if (loading) {
    return (
      <div className="kd min-h-screen px-4 sm:px-8 py-8">
        <Styles />
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="skeleton h-10 w-56" />
          <div className="skeleton h-56" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton h-32" />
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

  return (
    <div className="kd min-h-screen">
      <Styles />

      {shareNotice && (
        <div role="status" className="toast fixed right-4 top-4 z-[60] max-w-sm rounded-xl px-4 py-3 text-sm font-semibold pop-in">
          {shareNotice}
        </div>
      )}

      {/* Mobile overlay */}
      {navOpen && <button aria-label="Close menu" className="fixed inset-0 z-40 bg-[#082B38]/60 lg:hidden" onClick={() => setNavOpen(false)} />}

      {/* Sidebar */}
      <aside className={`side fixed inset-y-0 left-0 z-50 w-[264px] flex flex-col transition-transform duration-300 lg:translate-x-0 ${navOpen ? 'translate-x-0' : '-translate-x-full'}`} aria-label="Dashboard navigation">
        <div className="flex items-center gap-3 px-6 h-[72px] shrink-0">
          <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shrink-0">
            <img src="/koombo-logo.png" alt="Koombo" className="w-full h-full object-contain p-1.5" />
          </div>
          <div className="leading-tight">
            <p className="font-display text-white font-semibold text-[17px]">Koombo</p>
            <p className="text-xs text-[#8FB9C6]">Connectors</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV.map((item) => (
            <button key={item.id} onClick={() => goTo(item.id)} className={`nav-link ${activeNav === item.id ? 'on' : ''}`} aria-current={activeNav === item.id ? 'page' : undefined}>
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
            <button onClick={handleCopyCode} className="mt-3 w-full rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-semibold py-2 transition-colors">
              {copied ? 'Copied' : 'Copy code'}
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[264px]">
        {/* Top bar */}
        <header className="topbar sticky top-0 z-30">
          <div className="px-4 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button aria-label="Open menu" onClick={() => setNavOpen(true)} className="icon-btn lg:hidden">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h10" /></svg>
              </button>
              <h2 className="font-display text-lg sm:text-xl font-semibold truncate">Connector dashboard</h2>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <button onClick={() => goTo('invite')} className="btn btn-purple hidden sm:inline-flex">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                Invite a seller
              </button>
              <button aria-label="Notifications" onClick={() => goTo('merch')} className="icon-btn relative">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[var(--teal)] ping-dot" />
              </button>
              <div className="flex items-center gap-3 pl-3 border-l border-[var(--line)]">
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

        <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1280px] mx-auto space-y-6 fade-main">
          {/* Overview */}
          <section id="overview" className="scroll-mt-24">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">Welcome back, {firstName}</h1>
            <p className="t-mute mt-2 text-sm sm:text-base max-w-xl">Bring businesses to Koombo and refer products. You earn {COMMISSION_RATE}% commission on what they sell.</p>
          </section>

          {/* Commission + payout */}
          <div className="grid gap-6 lg:grid-cols-3">
            <section className="hero lg:col-span-2 rounded-3xl p-6 sm:p-8" aria-label="Commission information">
              <div className="hero-orb" aria-hidden />
              <div className="relative">
                <p className="text-[#CDB8F2] text-sm">Your commission rate</p>
                <div className="mt-2 flex items-end gap-4 flex-wrap">
                  <span className="font-display text-7xl sm:text-8xl font-bold leading-none tracking-tight">{COMMISSION_RATE}%</span>
                  <span className="pb-2 text-lg sm:text-xl font-medium text-white/90 max-w-[16rem] leading-snug">on every sale, every time.</span>
                </div>
                <div className="mt-6 grid sm:grid-cols-2 gap-3">
                  <div className="hero-tile">
                    <div className="hero-icon">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01" /></svg>
                    </div>
                    <div>
                      <p className="font-semibold">Bring businesses</p>
                      <p className="text-sm text-white/70 mt-0.5">Get {COMMISSION_RATE}% of every sale from businesses that join through your link.</p>
                    </div>
                  </div>
                  <div className="hero-tile">
                    <div className="hero-icon">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                    </div>
                    <div>
                      <p className="font-semibold">Refer products</p>
                      <p className="text-sm text-white/70 mt-0.5">Get {COMMISSION_RATE}% when a product you referred is bought.</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="card p-5 sm:p-6 flex flex-col">
              <h3 className="font-display font-semibold text-lg">Next payout</h3>
              <div className="mt-4 flex items-end justify-between gap-2">
                <span className="font-display text-3xl font-semibold tabular-nums">GH₵{earnings.toFixed(2)}</span>
                <span className="text-sm t-mute mb-1">of GH₵{PAYOUT_THRESHOLD.toLocaleString()}</span>
              </div>
              <div className="track mt-4">
                <div className="fill" style={{ width: `${payoutProgress}%` }} />
              </div>
              <p className="text-sm t-mute mt-4">
                {payoutRemaining > 0 ? (
                  <>
                    <span className="font-semibold t-ink">GH₵{payoutRemaining.toFixed(2)}</span> more to reach the minimum payout.
                  </>
                ) : (
                  'You’ve reached the minimum payout.'
                )}
              </p>
              <div className="mt-auto pt-5">
                <button onClick={() => goTo('earnings')} className="btn btn-teal-ghost w-full">View ledger</button>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard title="Total earnings" value={`GH₵${earnings.toFixed(2)}`} subtitle={`${COMMISSION_RATE}% on seller sales`} icon="currency" tone="purple" />
            <StatCard title="Sellers recruited" value={Math.round(totalReferrals)} subtitle={`${activeSellerCount} active`} icon="users" tone="teal" />
            <StatCard title="This period" value={Math.round(referralsInRange)} subtitle={`Last ${timeRange}`} icon="chart" tone="purple" />
            <StatCard title="Recent activity" value={(analytics?.recentActivity ?? []).length} subtitle="Signups and sales" icon="activity" tone="teal" />
          </div>

          {/* Chart + ledger */}
          <div id="earnings" className="grid grid-cols-1 xl:grid-cols-5 gap-6 scroll-mt-24">
            <div className="card xl:col-span-3 p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <h3 className="font-display font-semibold text-lg">Referral overview</h3>
                  <p className="text-sm t-mute">
                    {hoverIdx !== null && pts[hoverIdx]
                      ? `${pts[hoverIdx].count} on ${new Date(pts[hoverIdx].date).toLocaleDateString()}`
                      : 'Hover the line to see daily numbers'}
                  </p>
                </div>
                <div className="seg self-start sm:self-auto" role="tablist" aria-label="Time range">
                  <span className="seg-pill" style={{ transform: `translateX(${RANGES.indexOf(timeRange) * 100}%)` }} />
                  {RANGES.map((range) => (
                    <button key={range} role="tab" aria-selected={timeRange === range} onClick={() => setTimeRange(range)} className={`seg-btn ${timeRange === range ? 'on' : ''}`}>
                      {range}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative h-56 sm:h-64 w-full">
                <svg key={timeRange} className="w-full h-full overflow-visible" viewBox="0 0 800 200" preserveAspectRatio="none" onMouseLeave={() => setHoverIdx(null)}>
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
                    <line key={y} x1="30" x2="770" y1={y} y2={y} stroke="rgba(11,58,74,0.1)" strokeDasharray="4 6" />
                  ))}
                  {areaPath && <path d={areaPath} fill="url(#areaFill)" className="area-in" />}
                  <path d={linePath} fill="none" stroke="url(#lineStroke)" strokeWidth="3" strokeLinecap="round" pathLength={1} className="line-draw" vectorEffect="non-scaling-stroke" />
                  {pts.map((p, i) => (
                    <g key={p.date + i} onMouseEnter={() => setHoverIdx(i)}>
                      <rect x={p.x - 18} y={0} width={36} height={200} fill="transparent" />
                      {hoverIdx === i && <line x1={p.x} x2={p.x} y1={p.y} y2={190} stroke="rgba(84,32,168,0.35)" />}
                      <ellipse cx={p.x} cy={p.y} rx={hoverIdx === i ? 6 : 3.5} ry={hoverIdx === i ? 6 : 3.5} fill="#5420A8" stroke="#fff" strokeWidth="2" className="dot-in" style={{ animationDelay: `${0.9 + i * 0.05}s`, transition: 'rx .2s, ry .2s' }} />
                    </g>
                  ))}
                </svg>
                <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs t-mute py-1 pointer-events-none">
                  <span>{maxCount}</span>
                  <span>0</span>
                </div>
                {!pts.length && <p className="absolute inset-0 flex items-center justify-center text-sm t-mute">No referrals in this period yet.</p>}
              </div>
            </div>

            <div className="card xl:col-span-2 p-5 sm:p-6 flex flex-col">
              <p className="text-sm t-mute">Available for withdrawal</p>
              <h3 className="font-display mt-1 text-3xl font-semibold tracking-tight">{money(availableBalance)}</h3>
              <p className="mt-1 text-sm t-mute">Minimum {money(minimumWithdrawal)}</p>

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
          <section id="invite" className="card p-5 sm:p-6 scroll-mt-24">
            <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-start">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight">Invite a seller</h3>
                <p className="mt-2 text-sm t-mute max-w-2xl">Anyone who signs up with your link stays attributed to you, so you earn {COMMISSION_RATE}% on their sales.</p>
              </div>
              <div className="code-box">
                <div>
                  <p className="text-xs t-mute">Referral code</p>
                  <code className="font-mono text-2xl font-semibold tracking-[0.16em] break-all">{connector.referralCode || 'N/A'}</code>
                </div>
                <button onClick={handleCopyCode} className={`${copied ? 'btn-done' : 'btn-teal-ghost'} btn`}>{copied ? 'Copied' : 'Copy'}</button>
              </div>
            </div>

            {sellerInviteLink ? (
              <div className="mt-5 space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input readOnly aria-label="Invite link" value={sellerInviteLink} className="field font-mono text-sm flex-1 min-w-0" />
                  <button onClick={handleCopyInviteLink} className={`${linkCopied ? 'btn-done' : 'btn-teal-ghost'} btn sm:w-auto w-full`}>
                    {linkCopied ? 'Copied' : 'Copy link'}
                  </button>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <a href={whatsappSellerLink} target="_blank" rel="noreferrer" className="btn btn-purple w-full sm:w-auto">Send on WhatsApp</a>
                  <button type="button" onClick={shareSellerInvite} className="btn btn-teal w-full sm:w-auto">Share to another app</button>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-[var(--line)] bg-[var(--teal-soft)] p-4 text-sm t-ink">
                Your referral code isn’t available yet. Refresh the page or sign in again.
              </div>
            )}
          </section>

          {/* Merch */}
          <section id="merch" className="merch rounded-3xl p-5 sm:p-8 scroll-mt-24" aria-label="Koombo merch rewards">
            <div className="relative grid gap-8 md:grid-cols-[minmax(0,320px)_1fr] items-center">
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
                <h3 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight leading-tight text-white">Recruit {MERCH_GOAL} sellers, unlock the full Koombo gear set.</h3>
                <p className="text-white/70 mt-3 max-w-lg">Every seller who signs up with your link counts. Hit {MERCH_GOAL} and we’ll send you a tee, a cap and a mug, all free.</p>

                <div className="flex flex-wrap gap-2 mt-4">
                  {MERCH_ITEMS.map((item) => (
                    <span key={item.id} className="inc-chip">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.6} d="M5 13l4 4L19 7" /></svg>
                      {item.label}
                    </span>
                  ))}
                </div>

                <div className="mt-6">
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

                <div className="mt-6">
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
          <section id="referrals" className="card p-5 sm:p-6 scroll-mt-24">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-semibold text-lg">Recent referrals</h3>
              <span className="chip-count">{analytics?.recentActivity?.length ?? 0} entries</span>
            </div>
            <div className="overflow-x-auto -mx-5 sm:mx-0 px-5 sm:px-0">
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
                  {(analytics?.recentActivity ?? []).map((item, idx) => {
                    const ok = ['active', 'approved', 'verified'].includes(String(item.status || '').toLowerCase());
                    return (
                      <tr key={item.id || `${item.name}-${idx}`} className="row">
                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-3">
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
                        <td className="py-4 text-right t-mute">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!(analytics?.recentActivity ?? []).length && (
                <p className="py-8 text-center text-sm t-mute">No referrals yet. Share your invite link to get your first seller.</p>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

/* ---------- T-shirt with Koombo logo ---------- */
function KoomboShirt({ locked }: { locked: boolean }) {
  return (
    <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={`shirt-svg ${locked ? 'is-locked' : ''}`} role="img" aria-label="Koombo t-shirt with logo">
      <defs>
        <linearGradient id="shirtBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#35106F" />
        </linearGradient>
        <radialGradient id="shirtSheen" cx="0.3" cy="0.2" r="0.8">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id="shirtClip">
          <path d="M82 28 C92 44 148 44 158 28 L206 48 L228 98 L194 112 L184 98 L184 216 C184 220 181 222 178 222 L62 222 C59 222 56 220 56 216 L56 98 L46 112 L12 98 L34 48 Z" />
        </clipPath>
      </defs>
      <ellipse cx="120" cy="230" rx="70" ry="6" fill="#082B38" opacity="0.3" />
      <path d="M82 28 C92 44 148 44 158 28 L206 48 L228 98 L194 112 L184 98 L184 216 C184 220 181 222 178 222 L62 222 C59 222 56 220 56 216 L56 98 L46 112 L12 98 L34 48 Z" fill="url(#shirtBody)" stroke="#5EC4D6" strokeOpacity="0.55" strokeWidth="1.5" strokeLinejoin="round" />
      <g clipPath="url(#shirtClip)">
        <rect width="240" height="240" fill="url(#shirtSheen)" />
        <path d="M56 98 L56 222 M184 98 L184 222" stroke="#000" strokeOpacity="0.2" strokeWidth="6" />
        <path d="M10 98 L46 112 M194 112 L230 98" stroke="#0F7F96" strokeOpacity="0.5" strokeWidth="3" />
      </g>
      <path d="M82 28 C92 44 148 44 158 28 C150 58 90 58 82 28 Z" fill="#0F7F96" stroke="#5EC4D6" strokeOpacity="0.6" strokeWidth="1.2" />
      <g className="logo-patch">
        <circle cx="120" cy="110" r="30" fill="#fff" />
        <image href="/koombo-logo.png" x="95" y="85" width="50" height="50" preserveAspectRatio="xMidYMid meet" />
      </g>
      <text x="120" y="164" textAnchor="middle" fill="#D7F1F6" fontSize="11" fontWeight="600" letterSpacing="5" fontFamily="system-ui, sans-serif">KOOMBO</text>
    </svg>
  );
}

/* ---------- Merch art switcher ---------- */
function MerchArt({ id, locked }: { id: MerchId; locked: boolean }) {
  if (id === 'cap') return <KoomboCap locked={locked} />;
  if (id === 'mug') return <KoomboMug locked={locked} />;
  return <KoomboShirt locked={locked} />;
}

/* ---------- Cap with Koombo logo ---------- */
function KoomboCap({ locked }: { locked: boolean }) {
  return (
    <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={`shirt-svg ${locked ? 'is-locked' : ''}`} role="img" aria-label="Koombo cap with logo">
      <defs>
        <linearGradient id="capBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#35106F" />
        </linearGradient>
        <linearGradient id="capBrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#14A0B8" />
          <stop offset="100%" stopColor="#0A5C6E" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="214" rx="82" ry="7" fill="#082B38" opacity="0.3" />
      <path d="M48 160 C44 92 82 46 120 46 C158 46 196 92 192 160 Z" fill="url(#capBody)" stroke="#5EC4D6" strokeOpacity="0.55" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M120 46 C104 84 102 122 106 160 M120 46 C136 84 138 122 134 160" stroke="#000" strokeOpacity="0.25" strokeWidth="2" />
      <path d="M62 138 C90 150 150 150 178 138" stroke="#fff" strokeOpacity="0.15" strokeWidth="2" />
      <circle cx="120" cy="46" r="6" fill="#0F7F96" stroke="#5EC4D6" strokeOpacity="0.6" />
      <path d="M36 160 C80 146 160 146 204 160 C212 182 188 198 120 198 C52 198 28 182 36 160 Z" fill="url(#capBrim)" stroke="#5EC4D6" strokeOpacity="0.6" strokeWidth="1.5" strokeLinejoin="round" />
      <g className="logo-patch">
        <circle cx="120" cy="106" r="26" fill="#fff" />
        <image href="/koombo-logo.png" x="99" y="85" width="42" height="42" preserveAspectRatio="xMidYMid meet" />
      </g>
    </svg>
  );
}

/* ---------- Mug with Koombo logo ---------- */
function KoomboMug({ locked }: { locked: boolean }) {
  return (
    <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={`shirt-svg ${locked ? 'is-locked' : ''}`} role="img" aria-label="Koombo mug with logo">
      <defs>
        <linearGradient id="mugBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0A5C6E" />
          <stop offset="35%" stopColor="#14A0B8" />
          <stop offset="100%" stopColor="#0A4A5A" />
        </linearGradient>
      </defs>
      <ellipse cx="115" cy="216" rx="70" ry="7" fill="#082B38" opacity="0.3" />
      <path d="M170 92 C214 88 214 168 168 164" stroke="#5420A8" strokeWidth="14" strokeLinecap="round" fill="none" />
      <path d="M60 70 L60 196 C60 206 68 212 78 212 L152 212 C162 212 170 206 170 196 L170 70 Z" fill="url(#mugBody)" stroke="#8FD8E6" strokeOpacity="0.6" strokeWidth="1.5" strokeLinejoin="round" />
      <ellipse cx="115" cy="70" rx="55" ry="11" fill="#14A0B8" stroke="#8FD8E6" strokeOpacity="0.6" strokeWidth="1.5" />
      <ellipse cx="115" cy="71" rx="47" ry="8" fill="#062A35" />
      <rect x="72" y="84" width="6" height="110" rx="3" fill="#fff" opacity="0.14" />
      <g className="logo-patch">
        <circle cx="115" cy="136" r="28" fill="#fff" />
        <image href="/koombo-logo.png" x="92" y="113" width="46" height="46" preserveAspectRatio="xMidYMid meet" />
      </g>
      <text x="115" y="188" textAnchor="middle" fill="#D7F1F6" fontSize="10" fontWeight="600" letterSpacing="4" fontFamily="system-ui, sans-serif">KOOMBO</text>
    </svg>
  );
}

/* ---------- Small stats ---------- */
function MiniStat({ label, value, tone }: { label: string; value: string; tone: 'purple' | 'teal' }) {
  return (
    <div className={`mini ${tone}`}>
      <p className="text-xs t-mute">{label}</p>
      <p className="mt-1 text-sm font-semibold t-ink break-words">{value}</p>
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
    <div className="card stat p-5">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <p className="text-sm font-medium t-ink">{title}</p>
          <p className="text-xs t-mute mt-0.5">{subtitle}</p>
        </div>
        <div className={`stat-icon ${tone}`}>
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">{icons[icon]}</svg>
        </div>
      </div>
      <h4 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums break-words">{value}</h4>
    </div>
  );
}

/* ---------- Error shell ---------- */
function ErrorShell({ title, message, action }: { title: string; message: string; action?: React.ReactNode }) {
  return (
    <div className="kd min-h-screen flex items-center justify-center p-4">
      <Styles />
      <div className="card rounded-3xl p-8 sm:p-10 max-w-md w-full text-center pop-in">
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
        --ink: #0B3A4A;          /* teal-blue ink (replaces charcoal) */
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
      }
      .kd .font-display { font-family: 'Bricolage Grotesque', 'Figtree', system-ui, sans-serif; }
      .t-ink { color: var(--ink); }
      .t-mute { color: var(--ink-2); }

      @keyframes popIn { from { opacity: 0; transform: scale(.94) translateY(-6px); } to { opacity: 1; transform: none; } }
      @keyframes swapIn { from { opacity: 0; transform: translateY(12px) scale(.92); } to { opacity: 1; transform: none; } }
      @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
      @keyframes ping { 0% { box-shadow: 0 0 0 0 rgba(15,127,150,.5); } 100% { box-shadow: 0 0 0 8px rgba(15,127,150,0); } }
      @keyframes drawLine { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes dotIn { from { opacity: 0; transform: scale(0); } to { opacity: 1; transform: scale(1); } }
      @keyframes floatY { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
      @keyframes pageIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }

      .fade-main { animation: pageIn .6s cubic-bezier(.16,1,.3,1) both; }
      .pop-in { animation: popIn .4s cubic-bezier(.16,1,.3,1) both; }
      .swap { animation: swapIn .5s cubic-bezier(.34,1.4,.64,1) both; }
      .toast { background: var(--teal-d); color: #fff; box-shadow: 0 16px 40px -12px rgba(10,92,110,.55); }
      .ping-dot { animation: ping 2s infinite; }
      html { scroll-behavior: smooth; }

      /* Sidebar */
      .side { background: linear-gradient(180deg, #0B3A4A 0%, #082B38 100%); }
      .nav-link { width: 100%; display: flex; align-items: center; gap: .75rem; padding: .7rem .9rem; border-radius: 12px; color: #A9CBD5; font-size: .92rem; font-weight: 500; text-align: left; transition: background .2s, color .2s; }
      .nav-link:hover { background: rgba(255,255,255,.07); color: #fff; }
      .nav-link.on { background: var(--pu); color: #fff; box-shadow: 0 8px 20px -10px rgba(84,32,168,.9); }
      .side-card { border-radius: 16px; padding: 1rem; background: rgba(15,127,150,.22); border: 1px solid rgba(94,196,214,.25); }

      /* Top bar */
      .topbar { background: rgba(244,249,250,.85); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border-bottom: 1px solid var(--line); }
      .icon-btn { width: 40px; height: 40px; display: inline-flex; align-items: center; justify-content: center; border-radius: 12px; color: var(--ink); background: #fff; border: 1px solid var(--line); transition: background .2s, border-color .2s, color .2s; }
      .icon-btn:hover { background: var(--teal-soft); border-color: var(--teal); color: var,--teal-d); }
      .avatar { width: 40px; height: 40px; border-radius: 9999px; display: flex; align-items: center; justify-content: center; font-weight: 700; color: #fff; background: linear-gradient(135deg, var(--pu), var(--teal)); flex-shrink: 0; }

      /* Cards */
      .card { background: #fff; border: 1px solid var(--line); border-radius: 22px; box-shadow: 0 1px 2px rgba(11,58,74,.04), 0 12px 28px -20px rgba(11,58,74,.25); }
      .stat-icon { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
      .stat-icon.purple { background: var(--pu-soft); color: var(--pu); }
      .stat-icon.teal { background: var(--teal-soft); color: var(--teal); }
      .mini { border-radius: 14px; padding: .6rem .7rem; }
      .mini.purple { background: var(--pu-soft); }
      .mini.teal { background: var(--teal-soft); }

      /* Buttons */
      .btn { display: inline-flex; align-items: center; justify-content: center; gap: .5rem; padding: .75rem 1.25rem; border-radius: 12px; font-size: .9rem; font-weight: 600; cursor: pointer; text-align: center; transition: transform .2s, background .2s, box-shadow .2s, border-color .2s; }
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

      .field { width: 100%; border-radius: 12px; border: 1px solid var(--line); background: #fff; padding: .75rem 1rem; font-size: 1rem; color: var(--ink); outline: none; transition: border-color .2s, box-shadow .2s; }
      .field:focus { border-color: var(--pu); box-shadow: 0 0 0 4px rgba(84,32,168,.12); }
      .code-box { display: flex; align-items: center; gap: 1rem; justify-content: space-between; border-radius: 16px; border: 1px dashed #A9D3DD; background: var(--teal-soft); padding: .8rem 1rem; }

      /* Hero */
      .hero { position: relative; overflow: hidden; color: #fff; background: linear-gradient(135deg, #5420A8 0%, #35106F 100%); box-shadow: 0 24px 50px -28px rgba(53,16,111,.7); }
      .hero-orb { position: absolute; right: -90px; top: -90px; width: 320px; height: 320px; border-radius: 9999px; background: radial-gradient(circle, rgba(20,160,184,.65), rgba(20,160,184,0) 68%); pointer-events: none; }
      .hero-tile { display: flex; gap: .9rem; padding: 1rem; border-radius: 18px; background: rgba(255,255,255,.09); border: 1px solid rgba(255,255,255,.16); }
      .hero-icon { width: 42px; height: 42px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; background: var(--teal); color: #fff; }

      /* Segmented control */
      .seg { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); background: var(--teal-soft); border-radius: 12px; padding: 4px; }
      .seg-pill { position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc((100% - 8px) / 3); background: var(--pu); border-radius: 9px; transition: transform .4s cubic-bezier(.34,1.4,.64,1); }
      .seg-btn { position: relative; z-index: 1; padding: .4rem 1rem; font-size: .8rem; font-weight: 700; color: var(--ink-2); transition: color .25s; }
      .seg-btn.on { color: #fff; }

      .line-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: drawLine 1.6s .2s cubic-bezier(.65,0,.35,1) forwards; }
      .area-in { opacity: 0; animation: fadeIn 1s 1s forwards; }
      .dot-in { opacity: 0; transform-box: fill-box; transform-origin: center; animation: dotIn .4s cubic-bezier(.34,1.56,.64,1) forwards; }

      .track { height: 12px; border-radius: 9999px; background: var(--teal-soft); overflow: hidden; }
      .fill { height: 100%; border-radius: 9999px; background: linear-gradient(90deg, var(--pu), var(--teal)); transition: width 1.2s cubic-bezier(.16,1,.3,1); }

      /* Merch */
      .merch { position: relative; overflow: hidden; background: linear-gradient(135deg, #0B3A4A 0%, #0A5C6E 55%, #35106F 130%); box-shadow: 0 24px 50px -28px rgba(11,58,74,.7); }
      .shirt-stage { position: relative; display: flex; align-items: center; justify-content: center; aspect-ratio: 1; max-width: 320px; margin: 0 auto; width: 100%; }
      .shirt-glow { position: absolute; inset: 10%; border-radius: 9999px; background: radial-gradient(circle, rgba(255,255,255,.28), rgba(94,196,214,.18) 55%, transparent 72%); filter: blur(10px); }
      .shirt-svg { position: relative; width: 100%; height: 100%; animation: floatY 6s ease-in-out infinite; filter: drop-shadow(0 18px 22px rgba(0,0,0,.35)); transition: filter .6s; }
      .shirt-svg.is-locked { filter: drop-shadow(0 18px 22px rgba(0,0,0,.35)) grayscale(.65) opacity(.75); }
      .logo-patch { transform-box: fill-box; transform-origin: center; transition: transform .5s cubic-bezier(.34,1.56,.64,1); }
      .merch:hover .logo-patch { transform: scale(1.1); }
      .lock-chip { position: absolute; bottom: 4%; display: inline-flex; align-items: center; gap: .35rem; padding: .35rem .8rem; border-radius: 9999px; font-size: .75rem; font-weight: 600; background: rgba(255,255,255,.95); color: var(--teal-d); }
      .thumbs { display: grid; grid-template-columns: repeat(3, 1fr); gap: .6rem; margin-top: 1rem; }
      .thumb { display: flex; flex-direction: column; align-items: center; gap: .15rem; padding: .5rem .25rem; border-radius: 16px; background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.16); color: #D7F1F6; transition: border-color .25s, background .25s; }
      .thumb:hover { background: rgba(255,255,255,.14); }
      .thumb.on { border-color: #5EC4D6; background: rgba(94,196,214,.18); color: #fff; }
      .thumb-art { display: block; width: 48px; height: 48px; }
      .thumb .shirt-svg { animation: none; filter: none; }
      .inc-chip { display: inline-flex; align-items: center; gap: .35rem; padding: .3rem .75rem; border-radius: 9999px; font-size: .8rem; font-weight: 600; background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.2); color: #D7F1F6; }
      .steps { display: grid; grid-template-columns: repeat(10, 1fr); gap: 6px; }
      .steps span { height: 14px; border-radius: 6px; background: rgba(255,255,255,.16); transition: background .5s, transform .5s cubic-bezier(.34,1.56,.64,1); }
      .steps span.on { background: #5EC4D6; transform: scaleY(1.25); }

      /* Table */
      .row { border-bottom: 1px solid #EDF4F6; transition: background .2s; }
      .row:hover { background: var(--teal-soft); }
      .row-avatar { width: 32px; height: 32px; border-radius: 9999px; background: var(--pu-soft); color: var,--pu); display: flex; align-items: center; justify-content: center; font-size: .75rem; font-weight: 700; flex-shrink: 0; }
      .status { display: inline-flex; align-items: center; gap: .4rem; border-radius: 9999px; padding: .25rem .7rem; font-size: .75rem; font-weight: 600; background: var(--pu-soft); color: var(--pu); }
      .status.ok { background: var(--teal-soft); color: var(--teal-d); }
      .chip-count { font-size: .8rem; font-weight: 600; padding: .25rem .7rem; border-radius: 9999px; background: var(--teal-soft); color: var(--teal-d); }

      .skeleton { background: linear-gradient(110deg, #E4F4F7 8%, #F3EDFC 18%, #E4F4F7 33%); background-size: 200% 100%; animation: shimmer 1.6s linear infinite; border-radius: 20px; }

      @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; } html { scroll-behavior: auto; } }
    `}</style>
  );
}
