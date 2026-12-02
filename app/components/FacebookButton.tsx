"use client";

import { FACEBOOK_APP_ID, getApiBaseUrl } from '../../lib/auth-config';

const SDK_SRC = 'https://connect.facebook.net/en_US/sdk.js';
const SDK_ID = 'facebook-jssdk';

declare global {
  interface Window {
    fbAsyncInit?: () => void;
    FB?: {
      init: (options: { appId: string; cookie: boolean; xfbml: false; version: string }) => void;
      login: (callback: (response: { authResponse?: { accessToken?: string }; status?: string }) => void, options: { scope: string; return_scopes: boolean }) => void;
    };
  }
}

let sdkPromise: Promise<void> | null = null;

function loadFacebookSdk(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Facebook sign-in is only available in a browser.'));
  if (window.FB) return Promise.resolve();
  if (!sdkPromise) {
    sdkPromise = new Promise((resolve, reject) => {
      window.fbAsyncInit = () => {
        window.FB?.init({ appId: FACEBOOK_APP_ID, cookie: true, xfbml: false, version: 'v22.0' });
        resolve();
      };
      const existing = document.getElementById(SDK_ID) as HTMLScriptElement | null;
      if (existing) {
        window.setTimeout(() => window.FB ? resolve() : reject(new Error('Facebook sign-in could not load.')), 15000);
        return;
      }
      const script = document.createElement('script');
      script.id = SDK_ID;
      script.async = true;
      script.defer = true;
      script.src = SDK_SRC;
      script.onerror = () => {
        sdkPromise = null;
        reject(new Error('Facebook sign-in could not load. Check your network and Facebook app configuration.'));
      };
      document.head.appendChild(script);
    });
  }
  return sdkPromise;
}

export function openFacebookSignIn(
  onCredential: (accessToken: string, state: string) => void,
  onError?: (message: string) => void,
): () => void {
  if (!FACEBOOK_APP_ID) {
    onError?.('Facebook sign-in is unavailable because NEXT_PUBLIC_FACEBOOK_APP_ID is missing.');
    return () => {};
  }

  let cleaned = false;
  const cleanup = () => { cleaned = true; };

  loadFacebookSdk()
    .then(async () => {
      if (cleaned) return;
      const response = await fetch(`${getApiBaseUrl()}/api/bonanza/auth/facebook/state`, { method: 'GET' });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.state) throw new Error(data?.error || 'Facebook sign-in could not start.');

      window.FB?.login((loginResponse) => {
        if (cleaned) return;
        const accessToken = loginResponse.authResponse?.accessToken;
        if (accessToken) onCredential(accessToken, String(data.state));
        else onError?.('Facebook sign-in was cancelled or did not grant permission.');
      }, { scope: 'public_profile,email', return_scopes: true });
    })
    .catch((cause: unknown) => {
      onError?.(cause instanceof Error ? cause.message : 'Facebook sign-in could not load.');
    });

  return cleanup;
}
