import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

type Handler = (req: Request) => Promise<Response>;
let handler: Handler;

beforeEach(async () => {
  vi.resetModules();
  handler = (await import('../../api/emissions')).default;
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const req = (method = 'GET') => new Request('https://vestrail.test/api/emissions', { method });

const raw = [
  {
    token: 'ARB',
    name: 'Arbitrum',
    gecko_id: 'arbitrum',
    protocolId: 'arbitrum',
    circSupply: 1000,
    maxSupply: 10000,
    totalLocked: 500,
    mcap: 1500,
    unlocksPerDay: 12,
  },
];

describe('GET /api/emissions', () => {
  it('returns 503 blocked and makes no upstream call when DEFILLAMA_API_KEY is unset', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('DEFILLAMA_API_KEY', '');
    const res = await handler(req());
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ status: 'blocked', missing: ['DEFILLAMA_API_KEY'] });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('puts the key in the URL path, never in a query string or header', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('[]', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('DEFILLAMA_API_KEY', 'test-key');
    await handler(req());
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://pro-api.llama.fi/test-key/api/emissions');
    expect(url).not.toContain('apikey');
    expect(new Headers(init?.headers).has('apikey')).toBe(false);
  });

  it('returns 502 without rows or the key when DefiLlama answers 402', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('Upgrade', { status: 402 })));
    vi.stubEnv('DEFILLAMA_API_KEY', 'test-key');
    const res = await handler(req());
    expect(res.status).toBe(502);
    const text = await res.text();
    expect(text).not.toContain('test-key');
    expect(JSON.parse(text).rows).toBeUndefined();
  });

  it('returns a generic 502 when the network fails, without echoing the key-bearing URL', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('failed to fetch https://pro-api.llama.fi/test-key/api/emissions')));
    vi.stubEnv('DEFILLAMA_API_KEY', 'test-key');
    const res = await handler(req());
    expect(res.status).toBe(502);
    expect(await res.text()).not.toContain('test-key');
  });

  it('caches a successful response for one hour and carries attribution and normalized rows', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(raw), { status: 200 })));
    vi.stubEnv('DEFILLAMA_API_KEY', 'test-key');
    const res = await handler(req());
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toContain('s-maxage=3600');
    const body = await res.json();
    expect(body.status).toBe('ok');
    expect(body.attribution).toBe('Powered by DefiLlama');
    expect(body.rows).toHaveLength(1);
    expect(body.rows[0]).toMatchObject({ name: 'Arbitrum', slug: 'arbitrum', mcap: 1500 });
  });

  it('rejects non-GET methods with 405', async () => {
    const res = await handler(req('POST'));
    expect(res.status).toBe(405);
  });
});
