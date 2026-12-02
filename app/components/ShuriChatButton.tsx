'use client';

import { CSSProperties, FormEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SendHorizontal, X } from 'lucide-react';
import { useCookieConsent } from './cookies/CookieConsentProvider';
import { usePathname } from 'next/navigation';

type ChatMessage = {
  role: 'user' | 'assistant';
  text: string;
};

type ShuriProduct = {
  id: string;
  title: string;
  description?: string;
  price?: number | null;
  currency?: string;
  imageUrl?: string;
  sellerName?: string;
  location?: string;
  availability?: string;
  productUrl?: string;
};

/* Shuri's chat icon: a rounded speech bubble with a tail, three typing dots and a small sparkle. */
function ChatIcon({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 3C6.98 3 3 6.58 3 11c0 2.2 1.02 4.2 2.68 5.64-.1 1.25-.56 2.4-1.43 3.34a.6.6 0 0 0 .5 1c1.9-.1 3.5-.78 4.68-1.74.82.16 1.67.24 2.57.24 5.02 0 9-3.58 9-8s-3.98-8-9-8Z"
        fill="currentColor"
      />
      <circle cx="8.5" cy="11" r="1.15" fill="#ffffff" />
      <circle cx="12" cy="11" r="1.15" fill="#ffffff" />
      <circle cx="15.5" cy="11" r="1.15" fill="#ffffff" />
      <path
        d="M20.5 1.5l.55 1.45 1.45.55-1.45.55-.55 1.45-.55-1.45-1.45-.55 1.45-.55.55-1.45Z"
        fill="#5EEAD4"
      />
    </svg>
  );
}

export default function ShuriChatButton() {
  const { isReady } = useCookieConsent();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [products, setProducts] = useState<ShuriProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  // Tracks the on-screen keyboard on phones so the panel is never hidden behind it.
  const [viewport, setViewport] = useState<{ height: number; keyboard: number } | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const [sessionId] = useState(() => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return `shuri-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  });
  const pathname = usePathname();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('koombo-shuri-open', handleOpen);
    return () => window.removeEventListener('koombo-shuri-open', handleOpen);
  }, []);

  useEffect(() => {
    if (isOpen && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [isOpen, messages, isLoading]);

  useEffect(() => {
    if (!isOpen) return;
    const vv = window.visualViewport;
    if (!vv) return;

    const update = () => {
      const keyboard = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      // Only react to a real keyboard, not to small browser-chrome or pinch-zoom changes.
      setViewport(keyboard > 100 ? { height: vv.height, keyboard } : null);
    };

    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
      setViewport(null);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  async function sendMessage(event?: FormEvent) {
    event?.preventDefault();
    const trimmed = input.trim();

    if (!trimmed || isLoading) {
      return;
    }

    const userMessage = trimmed;
    setInput('');
    setMessages((current) => [...current, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/shuri', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage,
          history: messages.map(({ role, text }) => ({ role, text })),
          sessionId,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Shuri could not answer right now.');
      }

      setMessages((current) => [
        ...current,
        { role: 'assistant', text: payload.answer || 'I am ready to help you shop on Koombo.' },
      ]);

      setProducts(Array.isArray(payload.products) ? payload.products.slice(0, 4) : []);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          text:
            error instanceof Error
              ? error.message
              : 'I am having trouble responding right now. Please try again in a moment.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  const dashboardRoute =
    pathname.startsWith('/sellers/') ||
    pathname === '/sellers' ||
    pathname.startsWith('/seller/') ||
    pathname.includes('/connectors/dashboard') ||
    pathname === '/connectors/dashboard';

  if (dashboardRoute) {
    return null;
  }

  if (!isReady || !mounted) {
    return null;
  }

  const rootStyle = {
    '--shuri-vh': viewport ? `${viewport.height}px` : undefined,
    '--shuri-kb': viewport ? `${viewport.keyboard}px` : undefined,
  } as CSSProperties;

  const widget = (
    <div className="shuri-root" style={rootStyle}>
      <style>{`
        /*
          Set --shuri-top on :root to your site header height (e.g. :root { --shuri-top: 5rem; })
          so the chat can never grow underneath it.
        */
        .shuri-root {
          position: fixed;
          right: max(0.75rem, env(safe-area-inset-right));
          bottom: calc(max(0.75rem, env(safe-area-inset-bottom)) + var(--shuri-kb, 0px));
          z-index: 10000;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.625rem;
        }
        .shuri-panel {
          width: min(22rem, calc(100vw - max(1.5rem, env(safe-area-inset-left) + env(safe-area-inset-right))));
          max-width: 22rem;
          height: min(32rem, calc(var(--shuri-vh, 100dvh) - max(5rem, var(--shuri-top, 5rem)) - 1rem));
          min-height: min(18rem, calc(var(--shuri-vh, 100dvh) - max(5rem, var(--shuri-top, 5rem)) - 1rem));
          transform-origin: bottom right;
          animation: shuri-pop 0.22s ease-out;
        }
        @media (min-width: 640px) {
          .shuri-root {
            right: max(1.25rem, env(safe-area-inset-right));
            bottom: calc(1.25rem + var(--shuri-kb, 0px));
            gap: 0.75rem;
          }
          .shuri-panel {
            width: 22rem;
            height: min(32rem, calc(var(--shuri-vh, 100dvh) - var(--shuri-top, 5rem) - 6.5rem));
            min-height: 0;
          }
        }
        @keyframes shuri-pop {
          from { opacity: 0; transform: translateY(12px) scale(0.96); }
          to { opacity: 1; transform: none; }
        }
        @keyframes shuri-ping {
          0% { transform: scale(1); opacity: 0.6; }
          80%, 100% { transform: scale(1.8); opacity: 0; }
        }
        @keyframes shuri-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .shuri-float { animation: shuri-float 3.2s ease-in-out infinite; }
        .shuri-ping { animation: shuri-ping 2s cubic-bezier(0, 0, 0.2, 1) infinite; }
        @media (prefers-reduced-motion: reduce) {
          .shuri-ping, .shuri-panel, .shuri-float { animation: none; }
        }
      `}</style>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Shuri AI chat"
          className="shuri-panel flex flex-col overflow-hidden rounded-[20px] border border-[#CDEAF0] bg-white shadow-[0_20px_60px_rgba(8,58,74,0.30)] sm:rounded-3xl"
        >
          {/* HEADER */}
          <div className="flex shrink-0 items-center justify-between gap-3 bg-[#0B4F63] py-2.5 pl-3.5 pr-2.5 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 ring-1 ring-white/20">
                <ChatIcon className="h-5 w-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold leading-tight">Shuri AI</p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] leading-tight text-cyan-100">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-300" aria-hidden="true" />
                  Koombo Personal Agent
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Shuri chat"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 active:scale-95"
            >
              <X className="h-[18px] w-[18px]" />
            </button>
          </div>

          {/* MESSAGES */}
          <div
            ref={listRef}
            aria-live="polite"
            className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain bg-[#F2FAFC] p-3"
          >
            {messages.length === 0 && (
              <div className="flex min-h-full flex-col items-center justify-center gap-4 px-1 py-2 text-center">
                <div className="shuri-float grid h-16 w-16 place-items-center rounded-[22px] border-[3px] border-white bg-[#0B4F63] text-white shadow-[0_10px_24px_rgba(11,79,99,0.35)]">
                  <ChatIcon className="h-9 w-9" />
                </div>

                <div>
                  <h2 className="text-balance text-base font-extrabold leading-[1.2] tracking-[-0.01em] text-[#0B4F63]">
                    Hey there! I&apos;m Shuri
                  </h2>
                  <p className="mt-1.5 text-[13px] font-semibold text-[#0E7490]">How can I help you today?</p>
                  <p className="mx-auto mt-1 max-w-[15rem] text-xs leading-snug text-slate-500">
                    Ask about products, prices or sellers near you.
                  </p>
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-[13px] leading-[1.45] ${
                    message.role === 'user'
                      ? 'rounded-br-md bg-[#0B4F63] text-white'
                      : 'rounded-bl-md bg-white text-[#1F2937] shadow-sm ring-1 ring-[#D6EEF3]'
                  }`}
                >
                  {message.text}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md bg-white px-3 py-2 text-[13px] text-[#475569] shadow-sm ring-1 ring-[#D6EEF3]">
                  Shuri is thinking…
                </div>
              </div>
            )}

            {/* Product Cards */}
            {products.length > 0 && (
              <div className="grid gap-2">
                {products.map((product) => (
                  <a
                    key={product.id}
                    href={product.productUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex gap-2.5 rounded-xl bg-white p-2 shadow-sm ring-1 ring-[#D6EEF3] transition-transform duration-200 hover:scale-[1.01]"
                    aria-label={`View product ${product.title} on Koombo`}
                  >
                    {product.imageUrl && product.imageUrl !== '/logo.png' ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={product.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                    ) : (
                      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-[#E5F5F8] text-[11px] font-bold text-[#0B4F63]">
                        Koombo
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-[#172033]">{product.title}</p>
                      {product.price !== null && product.price !== undefined && (
                        <p className="mt-0.5 text-[13px] font-extrabold text-[#0B4F63]">
                          {product.currency || 'GHS'} {Number(product.price).toLocaleString()}
                        </p>
                      )}
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {product.sellerName || 'Koombo seller'}
                        {product.location ? ` • ${product.location}` : ''}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* INPUT BAR */}
          <form
            onSubmit={sendMessage}
            className="flex shrink-0 items-center gap-2 border-t border-[#D6EEF3] bg-white p-2.5"
          >
            {/* 16px text on phones prevents iOS from zooming the page on focus */}
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask Shuri anything…"
              enterKeyHint="send"
              autoComplete="off"
              className="h-10 min-w-0 flex-1 rounded-full border border-[#E5E7EB] bg-[#F2FAFC] px-4 text-base text-[#111827] outline-none transition focus:border-[#0B4F63] focus:ring-2 focus:ring-cyan-200 sm:text-[13px]"
              aria-label="Ask Shuri a question"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#0B4F63] text-white transition hover:bg-[#0E7490] disabled:cursor-not-allowed disabled:opacity-60"
              aria-label="Send message to Shuri"
            >
              <SendHorizontal className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Launcher: hidden while open on phones (the header has a close button) */}
      {isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Close Shuri chat"
          className="hidden h-12 w-12 place-items-center rounded-full border-2 border-white bg-[#0B4F63] text-white shadow-[0_10px_30px_rgba(11,79,99,0.5)] transition duration-200 hover:scale-105 hover:bg-[#0E7490] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300 sm:grid"
        >
          <X className="h-5 w-5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Shuri chat"
          className="group flex h-11 items-center rounded-full border-2 border-white bg-[#0B4F63] p-1 pr-3.5 text-white shadow-[0_0_0_3px_rgba(11,79,99,0.25),0_12px_32px_rgba(11,79,99,0.55)] transition duration-200 hover:scale-105 hover:bg-[#0E7490] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300 motion-reduce:transition-none sm:h-12 sm:p-1.5 sm:pr-4"
        >
          <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-[#0B4F63] sm:h-9 sm:w-9">
            <span aria-hidden className="shuri-ping absolute inset-0 rounded-full bg-cyan-300" />
            <ChatIcon className="relative h-5 w-5 text-[#0B4F63] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 sm:h-[22px] sm:w-[22px]" />
          </span>
          <span className="whitespace-nowrap pl-2 text-[13px] font-extrabold tracking-wide sm:text-sm">
            Ask Shuri
          </span>
        </button>
      )}
    </div>
  );

  return createPortal(widget, document.body);
}