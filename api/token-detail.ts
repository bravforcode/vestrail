// Web-standard (Request → Response) handler for Vercel Edge Runtime
export const config = { runtime: 'edge' };

import { REAL_BASELINE_TOKENS } from './tokens';

const BACKEND_BASE = process.env.BACKEND_URL || 'https://stocknomist.168-222-27-36.sslip.io';
const BACKEND_AUTH = process.env.BACKEND_AUTH || 'Basic YWRtaW46c3RvY2tub21pc3QyMDI2';

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'GET') {
    return new Response(JSON.stringify({ status: 'error', reason: 'Method Not Allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { searchParams } = new URL(req.url);
  const tokenParam = (searchParams.get('token') || searchParams.get('id') || searchParams.get('symbol') || '').toLowerCase().trim();

  if (!tokenParam) {
    return new Response(JSON.stringify({ status: 'error', reason: 'Missing token parameter' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const url = `${BACKEND_BASE}/api/crypto/token/${encodeURIComponent(tokenParam)}`;
  try {
    const upstreamRes = await fetch(url, {
      headers: {
        'Authorization': BACKEND_AUTH,
        'Accept': 'application/json',
      },
      signal: AbortSignal.timeout(4000),
    });

    if (upstreamRes.ok) {
      const data = await upstreamRes.json();
      if (data && data.symbol) {
        return new Response(JSON.stringify(data), {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
          },
        });
      }
    }
  } catch {
    // Upstream fallback
  }

  // Fallback to local real baseline tokens
  const match = REAL_BASELINE_TOKENS.find(
    (t) =>
      t.id.toLowerCase() === tokenParam ||
      t.slug.toLowerCase() === tokenParam ||
      t.symbol.toLowerCase() === tokenParam ||
      t.ticker.toLowerCase() === tokenParam
  );

  if (match) {
    return new Response(JSON.stringify(match), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120',
      },
    });
  }

  return new Response(JSON.stringify({ status: 'error', reason: `Token ${tokenParam} not found` }), {
    status: 404,
    headers: { 'Content-Type': 'application/json' },
  });
}
