import { NextRequest, NextResponse } from 'next/server';

const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE ||
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (process.env.NODE_ENV === 'development' ? 'http://localhost:5000' : 'https://unimart-backend-2.onrender.com')
).replace(/\/+$/, '').replace(/\/api$/i, '');

function sanitizeText(value: unknown, maxLength = 2000) {
  if (typeof value !== 'string') return '';
  return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function extractListings(payload: any): any[] {
  const candidates = [payload?.data, payload?.listings, payload?.products, payload?.data?.listings, payload?.data?.products];
  return candidates.find(Array.isArray) || [];
}

async function catalogFallback(question: string) {
  const terms = question.toLowerCase().match(/[a-z0-9]+/g)?.filter((word) => word.length > 2) || [];
  const response = await fetch(`${API_BASE}/api/public/listings?limit=100`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  const payload = response?.ok ? await response.json().catch(() => null) : null;
  const listings = extractListings(payload);
  const matches = listings
    .map((item: any, index: number) => ({
      id: String(item?._id || item?.id || index),
      title: sanitizeText(item?.title, 180) || 'Product',
      description: sanitizeText(item?.description, 500),
      price: Number.isFinite(Number(item?.price)) ? Number(item.price) : null,
      currency: item?.currency || 'GHS',
      imageUrl: item?.imageUrl || item?.imageUrls?.[0] || item?.images?.[0]?.url || '',
      sellerName: sanitizeText(item?.businessName || item?.sellerName, 100),
      location: sanitizeText(item?.location, 100),
      availability: item?.stock === 0 ? 'Out of stock' : item?.availability || 'Available',
      searchText: `${item?.title || ''} ${item?.description || ''} ${item?.category || ''} ${item?.businessName || ''} ${item?.sellerName || ''}`.toLowerCase(),
    }))
    .filter((item: any) => terms.length === 0 || terms.some((term) => item.searchText.includes(term)))
    .slice(0, 4);

  if (matches.length) {
    const summaries = matches.map((item: any) =>
      `${item.title}${item.price !== null ? ` — ${item.currency} ${item.price.toLocaleString()}` : ' — price on request'}${item.sellerName ? `, from ${item.sellerName}` : ''}${item.location ? ` (${item.location})` : ''}`,
    );
    return {
      answer: `Here are live Koombo listings matching your question:\n${summaries.join('\n')}\nOpen the Shop page to view each listing and contact its seller.`,
      products: matches.map(({ searchText: _searchText, ...product }: any) => product),
      suggestions: ['Browse all products', 'Search a different product'],
      source: 'live-catalog',
    };
  }

  if (/\b(sell|seller|list|listing|vendor)\b/.test(question.toLowerCase())) {
    return {
      answer: 'You can sell on Koombo by creating a seller account, adding your product photos and details, then submitting the listing for review. Shuri can draft listing details from product photos in the seller listing flow.',
      products: [],
      suggestions: ['How do I list a product?', 'Browse products'],
      source: 'koombo-help',
    };
  }
  if (/\b(buy|shop|purchase|order|contact seller)\b/.test(question.toLowerCase())) {
    return {
      answer: listings.length
        ? 'Koombo is a marketplace where you can browse approved listings, open a product, and message its seller. I could not find a listing matching those words; try a product name or category, or browse the Shop page.'
        : 'Koombo is a marketplace for discovering products and contacting sellers. I could not reach the live catalog just now, so I can’t confirm current products or prices. Please try again shortly or browse the Shop page.',
      products: [],
      suggestions: ['Browse all products', 'Ask about a product category'],
      source: 'koombo-help',
    };
  }
  if (/\b(shuri|koombo|how does|what is|help|account|sign up|signup|delivery|payment)\b/.test(question.toLowerCase())) {
    return {
      answer: 'Koombo is a social commerce marketplace for discovering products and connecting directly with sellers. Shuri is Koombo’s AI assistant: it helps shoppers find listed products and helps sellers draft product listings from photos. Product availability and prices come from live seller listings, so check the listing and confirm details with the seller before purchasing.',
      products: [],
      suggestions: ['Find a product', 'How do I sell on Koombo?', 'Browse all products'],
      source: 'koombo-help',
    };
  }

  return {
    answer: listings.length
      ? 'I could not find a matching product in the live Koombo listings. Try a product name, seller, or category, or browse the Shop page.'
      : 'I can help with Koombo shopping and seller listings, but the live catalog is not reachable right now. Please try again shortly.',
    products: [],
    suggestions: ['Browse all products', 'How do I sell on Koombo?'],
    source: 'koombo-help',
  };
}

function isMissingResources(message: string) {
  return /resources?\s+(were\s+)?not\s+found|no\s+(relevant\s+)?resources\s+found|resource_not_found/i.test(message);
}

export async function GET() {
  try {
    const response = await fetch(`${API_BASE}/api/shuri`, { cache: 'no-store' });
    return NextResponse.json({ ok: response.ok, provider: 'Koombo backend / OpenRouter' });
  } catch {
    return NextResponse.json({ ok: false, provider: 'Koombo backend / OpenRouter' });
  }
}

export async function POST(req: NextRequest) {
  let fallbackQuestion = '';
  try {
    const body = await req.json();
    const userMessage = sanitizeText(body?.userMessage, 2000);
    if (!userMessage) return NextResponse.json({ error: 'A user message is required.' }, { status: 400 });
    fallbackQuestion = userMessage;

    const history = Array.isArray(body?.history)
      ? body.history.slice(-8).map((message: { role?: string; text?: string }) => ({
          role: message?.role === 'user' ? 'user' : 'assistant',
          text: sanitizeText(message?.text, 1200),
        })).filter((message: { text: string }) => Boolean(message.text))
      : [];

    const response = await fetch(`${API_BASE}/api/shuri`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userMessage,
        history,
        customerId: body?.customerId || null,
        authorized: Boolean(body?.authorized),
        sessionId: sanitizeText(body?.sessionId, 120) || null,
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(22000),
    }).catch(() => null);
    if (!response) {
      return NextResponse.json(await catalogFallback(userMessage), { status: 200, headers: { 'Cache-Control': 'no-store' } });
    }
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const backendError = sanitizeText(payload?.error || payload?.message, 500);
      console.warn('[Shuri] AI backend request failed; answering from available Koombo data.', backendError || response.status);
      return NextResponse.json(await catalogFallback(userMessage), { headers: { 'Cache-Control': 'no-store' } });
    }

    const answer = sanitizeText(payload?.answer || payload?.message, 5000);
    if (!answer || isMissingResources(answer)) {
      return NextResponse.json(await catalogFallback(userMessage), { headers: { 'Cache-Control': 'no-store' } });
    }

    return NextResponse.json({
      answer,
      products: Array.isArray(payload?.products) ? payload.products.slice(0, 4) : [],
      suggestions: Array.isArray(payload?.suggestions) ? payload.suggestions.slice(0, 4) : [],
      source: sanitizeText(payload?.source || (payload?.degraded ? 'catalog-fallback' : 'shuri'), 80) || 'shuri',
      degraded: Boolean(payload?.degraded),
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    if (fallbackQuestion) return NextResponse.json(await catalogFallback(fallbackQuestion));
    return NextResponse.json({ error: 'Shuri could not process that message. Please try again.' }, { status: 503 });
  }
}
