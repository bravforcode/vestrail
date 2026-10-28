import type { RealToken, RealProtocolBuyback, RealMarketMaker } from '../types/crypto';
import { REAL_BASELINE_TOKENS } from '../../api/tokens';
import { REAL_BASELINE_BUYBACKS } from '../../api/buybacks';
import { REAL_BASELINE_MARKET_MAKERS } from '../../api/market-makers';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const CACHE_TTL_MS = 60 * 1000; // 1 minute in-memory cache
const memoryCache = new Map<string, CacheEntry<unknown>>();

function getCached<T>(key: string): T | null {
  const entry = memoryCache.get(key);
  if (entry && Date.now() - entry.timestamp < CACHE_TTL_MS) {
    return entry.data as T;
  }
  return null;
}

function setCached<T>(key: string, data: T): void {
  memoryCache.set(key, { data, timestamp: Date.now() });
}

async function safeFetchJson<T>(url: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return data as T;
      }
      if (data && typeof data === 'object' && !Array.isArray(data) && !('error' in data)) {
        return data as T;
      }
    }
  } catch {
    // Network or parse failure, return verified fallback
  }
  return fallback;
}

/**
 * Fetches real tokens list with live prices, supply, and upcoming unlock schedules.
 */
export async function fetchRealTokens(): Promise<RealToken[]> {
  const cacheKey = 'tokens';
  const cached = getCached<RealToken[]>(cacheKey);
  if (cached) return cached;

  const tokens = await safeFetchJson<RealToken[]>('/api/tokens', REAL_BASELINE_TOKENS as unknown as RealToken[]);
  setCached(cacheKey, tokens);
  return tokens;
}

/**
 * Fetches real token deep-dive analytics by slug, id, or ticker symbol.
 */
export async function fetchRealTokenDetail(slugOrSymbol: string): Promise<RealToken | null> {
  if (!slugOrSymbol) return null;
  const needle = slugOrSymbol.toLowerCase().trim();
  const cacheKey = `token_detail_${needle}`;
  const cached = getCached<RealToken>(cacheKey);
  if (cached) return cached;

  // First check if already in cached tokens
  const allTokens = await fetchRealTokens();
  const existing = allTokens.find(
    (t) =>
      t.id.toLowerCase() === needle ||
      t.slug.toLowerCase() === needle ||
      t.symbol.toLowerCase() === needle ||
      t.ticker.toLowerCase() === needle
  );

  const fallbackToken = existing || (REAL_BASELINE_TOKENS as unknown as RealToken[]).find(
    (t) =>
      t.id.toLowerCase() === needle ||
      t.slug.toLowerCase() === needle ||
      t.symbol.toLowerCase() === needle ||
      t.ticker.toLowerCase() === needle
  ) || null;

  try {
    const res = await fetch(`/api/token-detail?token=${encodeURIComponent(needle)}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const detail = await res.json();
      if (detail && detail.symbol) {
        setCached(cacheKey, detail);
        return detail as RealToken;
      }
    }
  } catch {
    // Fall back to matched token
  }

  if (fallbackToken) {
    setCached(cacheKey, fallbackToken);
  }
  return fallbackToken;
}

/**
 * Fetches emissions and projected supply inflation rates.
 */
export async function fetchRealEmissions(): Promise<RealToken[]> {
  return fetchRealTokens();
}

/**
 * Fetches verified protocol fees and automated buybacks from DefiLlama data.
 */
export async function fetchRealBuybacks(): Promise<RealProtocolBuyback[]> {
  const cacheKey = 'buybacks';
  const cached = getCached<RealProtocolBuyback[]>(cacheKey);
  if (cached) return cached;

  const buybacks = await safeFetchJson<RealProtocolBuyback[]>(
    '/api/buybacks',
    REAL_BASELINE_BUYBACKS as unknown as RealProtocolBuyback[]
  );
  setCached(cacheKey, buybacks);
  return buybacks;
}

/**
 * Fetches verified institutional market maker desks and exchange liquidity venues.
 */
export async function fetchRealMarketMakers(): Promise<RealMarketMaker[]> {
  const cacheKey = 'market_makers';
  const cached = getCached<RealMarketMaker[]>(cacheKey);
  if (cached) return cached;

  const mms = await safeFetchJson<RealMarketMaker[]>(
    '/api/market-makers',
    REAL_BASELINE_MARKET_MAKERS as unknown as RealMarketMaker[]
  );
  setCached(cacheKey, mms);
  return mms;
}
