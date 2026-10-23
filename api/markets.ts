import { normalizeMarkets, CG_ATTRIBUTION } from '../src/lib/marketData.js';

// Web-standard (Request → Response) handler; the Node runtime ignores its return value.
export const config = { runtime: 'edge' };

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'GET') {
    return new Response(
      JSON.stringify({ status: 'error', reason: 'Method Not Allowed' }),
      {
        status: 405,
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );
  }

  const url =
    'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false';

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  const apiKey = process.env.COINGECKO_API_KEY;
  if (apiKey && apiKey.trim() !== '') {
    headers['x-cg-demo-api-key'] = apiKey;
  }

  try {
    const upstreamRes = await fetch(url, { headers });
    if (!upstreamRes.ok) {
      return new Response(
        JSON.stringify({
          status: 'error',
          reason: `Upstream error: ${upstreamRes.status} ${upstreamRes.statusText}`,
        }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );
    }

    const raw = await upstreamRes.json();
    const rows = normalizeMarkets(raw);

    return new Response(
      JSON.stringify({
        status: 'ok',
        attribution: CG_ATTRIBUTION,
        rows,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=3600',
        },
      },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        status: 'error',
        reason: err instanceof Error ? err.message : 'Upstream error',
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );
  }
}
