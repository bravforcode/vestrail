export const CG_ATTRIBUTION = 'Powered by CoinGecko';

export type MarketRow = {
  slug: string;
  ticker: string;
  name: string;
  rank: number | null;
  price: number;
  marketCap: number | null;
  fdv: number | null;
  volume24h: number | null;
  circulatingSupply: number | null;
  totalSupply: number | null;
  maxSupply: number | null;
  change24h: number | null;
};

export function toFiniteOrNull(val: unknown): number | null {
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

export function normalizeMarkets(raw: unknown): MarketRow[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const rows: MarketRow[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') {
      continue;
    }

    const obj = item as Record<string, unknown>;
    const currentPrice = obj.current_price;

    if (typeof currentPrice !== 'number' || !Number.isFinite(currentPrice)) {
      continue;
    }

    rows.push({
      slug: typeof obj.id === 'string' ? obj.id : String(obj.id ?? ''),
      ticker: typeof obj.symbol === 'string' ? obj.symbol.toUpperCase() : '',
      name: typeof obj.name === 'string' ? obj.name : '',
      rank: toFiniteOrNull(obj.market_cap_rank),
      price: currentPrice,
      marketCap: toFiniteOrNull(obj.market_cap),
      fdv: toFiniteOrNull(obj.fully_diluted_valuation),
      volume24h: toFiniteOrNull(obj.total_volume),
      circulatingSupply: toFiniteOrNull(obj.circulating_supply),
      totalSupply: toFiniteOrNull(obj.total_supply),
      maxSupply: toFiniteOrNull(obj.max_supply),
      change24h: toFiniteOrNull(obj.price_change_percentage_24h),
    });
  }

  return rows;
}

export type MarketsResult =
  | { status: 'ok'; attribution: string; rows: MarketRow[] }
  | { status: 'error'; reason: string };

export async function loadMarkets(
  fetchImpl: typeof fetch,
  url: string,
  init?: RequestInit,
): Promise<MarketsResult> {
  try {
    const res = await fetchImpl(url, {
      headers: { Accept: 'application/json' },
      ...init,
    });
    if (!res.ok) {
      let reason = `HTTP error ${res.status}`;
      try {
        const body = await res.json();
        if (body && typeof body === 'object' && typeof body.reason === 'string') {
          reason = body.reason;
        }
      } catch {
        // ignore non-json error body
      }
      return { status: 'error', reason };
    }

    const body = await res.json();
    if (
      body &&
      typeof body === 'object' &&
      body.status === 'ok' &&
      Array.isArray(body.rows)
    ) {
      return {
        status: 'ok',
        attribution:
          typeof body.attribution === 'string' ? body.attribution : CG_ATTRIBUTION,
        rows: body.rows as MarketRow[],
      };
    }

    return { status: 'error', reason: 'Invalid response body' };
  } catch (err) {
    return {
      status: 'error',
      reason: err instanceof Error ? err.message : 'Unknown error',
    };
  }
}
