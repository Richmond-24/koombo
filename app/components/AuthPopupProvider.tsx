'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthModal, { AuthMode, AuthProvider } from './AuthModal';
import { getApiBaseUrl } from '../../lib/auth-config';
import { OPEN_AUTH_EVENT, hasAuthenticated, markAuthCompleted } from '../../lib/auth-popup';

export default function AuthPopupProvider() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>('signup');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (!hasAuthenticated()) {
      setMode('signup');
      setOpen(true);
    }

    const onOpenAuth = (event: Event) => {
      const requestedMode = (event as CustomEvent<{ mode?: AuthMode }>).detail?.mode;
      setError('');
      setMode(requestedMode === 'signup' ? 'signup' : 'signin');
      setOpen(true);
    };

    const onAuthCompleted = () => setOpen(false);

    window.addEventListener(OPEN_AUTH_EVENT, onOpenAuth);
    window.addEventListener('koombo:auth-completed', onAuthCompleted);
    window.addEventListener('storage', onAuthCompleted);

    return () => {
      window.removeEventListener(OPEN_AUTH_EVENT, onOpenAuth);
      window.removeEventListener('koombo:auth-completed', onAuthCompleted);
      window.removeEventListener('storage', onAuthCompleted);
    };
  }, []);

  async function authenticateGoogleCredential(credential: string) {
    if (loading) return;
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${getApiBaseUrl()}/api/bonanza/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ credential }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || 'Google sign-in failed. Please try again.');

      if (data?.token) localStorage.setItem('koombo_buyer_token', String(data.token));
      if (data?.buyerId) localStorage.setItem('koombo_buyer_id', String(data.buyerId));
      if (data?.buyer) {
        localStorage.setItem('koombo_buyer', JSON.stringify(data.buyer));
        if (data.buyer.fullName) localStorage.setItem('koombo_buyer_name', String(data.buyer.fullName));
        if (data.buyer.email) localStorage.setItem('koombo_buyer_email', String(data.buyer.email));
      }

      markAuthCompleted();
      setOpen(false);
      router.push('/shop');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Google sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function continueWithProvider(provider: AuthProvider, requestedMode: AuthMode) {
    setError('');
    if (provider !== 'google') {
      router.push(requestedMode === 'signup' ? '/seller/setup' : '/seller/signin');
    }
  }

  async function continueWithEmail(details: { name: string; email: string; phone: string }, requestedMode: AuthMode) {
    if (requestedMode === 'signin') {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${getApiBaseUrl()}/api/bonanza/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: details.email }),
        });
        const data = await response.json().catch(() => null);
        if (!response.ok) throw new Error(data?.error || 'Could not sign you in.');
        if (data?.token) localStorage.setItem('koombo_buyer_token', String(data.token));
        if (data?.buyerId) localStorage.setItem('koombo_buyer_id', String(data.buyerId));
        if (data?.buyer) {
          localStorage.setItem('koombo_buyer', JSON.stringify(data.buyer));
          if (data.buyer.fullName) localStorage.setItem('koombo_buyer_name', String(data.buyer.fullName));
          if (data.buyer.email) localStorage.setItem('koombo_buyer_email', String(data.buyer.email));
        }
        markAuthCompleted();
        setOpen(false);
        router.push('/shop');
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Could not sign you in.');
      } finally {
        setLoading(false);
      }
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/bonanza/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: details.name, email: details.email, phone: details.phone, campaign: 'Koombo Bonanza' }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || 'Could not submit your prize entry. Please try again.');
      setError(data?.message || 'You’re on the Koombo Bonanza list. Check your email for updates.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not submit your prize entry. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthModal
      open={open}
      onClose={() => {
        setOpen(false);
      }}
      initialMode={mode}
      onProvider={continueWithProvider}
      onGoogleCredential={authenticateGoogleCredential}
      onGoogleError={(message) => { setError(message); setLoading(false); }}
      termsHref="/terms"
      privacyHref="/privacy-policy"
      providerLoading={loading}
      providerError={error}
    />
  );
}
