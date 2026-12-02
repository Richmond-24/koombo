'use client';

import { useCookieConsent } from './CookieConsentProvider';

export default function CookieConsentBanner() {
  const { isBannerVisible, acceptAll, rejectOptional, openPreferences } = useCookieConsent();

  if (!isBannerVisible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed inset-x-0 bottom-0 z-[200] flex justify-center px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-4 sm:pb-4"
    >
      <div className="w-full max-w-md rounded-xl border border-[#E5E7EB] bg-white/95 p-3 shadow-[0_12px_40px_-12px_rgba(15,23,42,0.35)] backdrop-blur-xl sm:max-w-3xl sm:rounded-2xl sm:p-4 lg:max-w-4xl lg:p-5">
        <div className="flex flex-col gap-2.5 sm:gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          {/* Text */}
          <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F3E8FF] text-sm sm:h-9 sm:w-9 sm:text-lg">
              🍪
            </span>
            <div className="min-w-0">
              <h2 className="text-[13px] font-bold leading-tight text-[#101820] sm:text-base lg:text-lg">
                Your privacy matters to us
              </h2>
              <p className="mt-0.5 text-[11px] leading-snug text-[#475569] sm:mt-1 sm:text-sm sm:leading-relaxed">
                <span className="sm:hidden">
                  We use cookies to improve your experience and keep Koombo secure. You choose which to allow.
                </span>
                <span className="hidden sm:inline">
                  Koombo uses cookies to improve your shopping experience, personalize content, understand how our
                  platform is used, and keep our services secure. You can choose which cookies to allow.
                </span>
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex w-full shrink-0 items-center gap-1.5 sm:gap-2 lg:w-auto">
            <button
              type="button"
              onClick={acceptAll}
              className="inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-full bg-[#5B21B6] px-3 py-1.5 text-[11px] font-bold text-white shadow-[0_6px_14px_rgba(91,33,182,0.22)] transition hover:bg-[#4C1D95] sm:flex-none sm:px-4 sm:py-2 sm:text-sm"
            >
              Accept all
            </button>
            <button
              type="button"
              onClick={rejectOptional}
              className="inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-full border border-[#D1D5DB] bg-white px-3 py-1.5 text-[11px] font-bold text-[#101820] transition hover:bg-[#F8FAFC] sm:flex-none sm:px-4 sm:py-2 sm:text-sm"
            >
              <span className="sm:hidden">Reject</span>
              <span className="hidden sm:inline">Reject optional</span>
            </button>
            <button
              type="button"
              onClick={openPreferences}
              className="inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-full border border-[#E9D5FF] bg-[#F5F3FF] px-3 py-1.5 text-[11px] font-bold text-[#5B21B6] transition hover:bg-[#F0E7FF] sm:flex-none sm:px-4 sm:py-2 sm:text-sm"
            >
              <span className="sm:hidden">Customize</span>
              <span className="hidden sm:inline">Customize preferences</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}