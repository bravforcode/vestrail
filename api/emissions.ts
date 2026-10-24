import { normalizeEmissions, DL_ATTRIBUTION } from '../src/lib/emissionData.js';

// Web-standard (Request → Response) handler; the Node runtime ignores its return value.
export const config = { runtime: 'edge' };

function json(body: unknown, status: number, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'GET') {
    return json({ status: 'error', reason: 'Method Not Allowed' }, 405);
  }

  const apiKey = process.env.DEFILLAMA_API_KEY?.trim();
  if (!apiKey) {
    return json({ status: 'blocked', missing: ['DEFILLAMA_API_KEY'] }, 503);
  }

  // The Pro API takes the key in the path. Never echo this URL or the key in a response.
  const url = `https://pro-api.llama.fi/${encodeURIComponent(apiKey)}/api/emissions`;

  try {
    const upstreamRes = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!upstreamRes.ok) {
      return json({ status: 'error', reason: `Upstream error: ${upstreamRes.status}` }, 502);
    }

    const rows = normalizeEmissions(await upstreamRes.json());
    return json(
      { status: 'ok', attribution: DL_ATTRIBUTION, rows },
      200,
      { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=3600' },
    );
  } catch {
    return json({ status: 'error', reason: 'Upstream unavailable' }, 502);
  }
}
