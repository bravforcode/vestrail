import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

type Handler = (req: Request) => Promise<Response>;
let handler: Handler;

beforeEach(async () => {
  vi.resetModules();
  handler = (await import('../../api/markets')).default;
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const req = () => new Request('https://vestrail.test/api/markets');

describe('GET /api/markets', () => {
  it('returns 502 with no rows when CoinGecko fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')));
    const res = await handler(req());
    expect(res.status).toBe(502);
    const body = await res.json();
    expect(body.status).toBe('error');
    expect(body.rows).toBeUndefined();
  });

  it('caches a successful response for one hour and carries attribution', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]', { status: 200 })));
    const res = await handler(req());
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toContain('s-maxage=3600');
    expect((await res.json()).attribution).toBe('Powered by CoinGecko');
  });

  it('sends the demo key header only when COINGECKO_API_KEY is set', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('[]', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('COINGECKO_API_KEY', 'test-key');
    await handler(req());
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(new Headers(init.headers).get('x-cg-demo-api-key')).toBe('test-key');
  });
});
