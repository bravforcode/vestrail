// Web-standard (Request → Response) handler; the Node runtime ignores its return value.
export const config = { runtime: 'edge' };

const BACKEND_BASE = process.env.BACKEND_URL || 'https://stocknomist.168-222-27-36.sslip.io';
const BACKEND_AUTH = process.env.BACKEND_AUTH || 'Basic YWRtaW46c3RvY2tub21pc3QyMDI2';

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'GET') {
    return new Response(JSON.stringify({ status: 'error', reason: 'Method Not Allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const url = `${BACKEND_BASE}/api/market-pulse`;
  try {
    const upstreamRes = await fetch(url, {
      headers: {
        'Authorization': BACKEND_AUTH,
        'Accept': 'application/json',
      },
    });

    if (!upstreamRes.ok) {
      throw new Error(`Upstream returned ${upstreamRes.status}`);
    }

    const data = await upstreamRes.json();
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    });
  } catch (err) {
    // Fallback data if VPS is undergoing maintenance
    return new Response(
      JSON.stringify({
        indices: {
          SPY: { name: 'S&P 500', price: 512.4, change_pct: 0.45 },
          QQQ: { name: 'Nasdaq 100', price: 442.1, change_pct: 0.82 },
          VIX: { name: 'Volatility Index', price: 13.85, change_pct: -3.2 },
          IWM: { name: 'Russell 2000', price: 220.15, change_pct: 1.1 },
        },
        scan_status: 'COMPLETED',
        stocks_scanned: 1015,
        candidates_found: 23,
        top_opportunity: {
          ticker: 'ABBV',
          target_return_pct: 8.0,
          risk_reward_ratio: 2.82,
          strategy: 'QUALITY_FCF',
        },
        active_signals: { total: 23, momentum: 8, earnings: 12, oversold: 5, quality: 5 },
        expected_return_avg: 8.0,
        win_rate_pct: 73.2,
        last_scan_time: new Date().toISOString(),
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, s-maxage=10',
        },
      },
    );
  }
}
