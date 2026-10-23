import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

type Handler = (req: Request) => Promise<Response>;
let handler: Handler;

beforeEach(async () => {
  vi.resetModules();
  handler = (await import('../../api/checkout')).default;
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const post = () =>
  new Request('https://vestrail.test/api/checkout', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ plan: 'team' }),
  });

describe('POST /api/checkout', () => {
  it('returns 503 blocked and calls nothing when Stripe keys are missing', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', '');
    vi.stubEnv('STRIPE_PRICE_ID', '');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const res = await handler(post());
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ status: 'blocked' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuses a live secret key and calls nothing', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_live_example');
    vi.stubEnv('STRIPE_PRICE_ID', 'price_example');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const res = await handler(post());
    expect(res.status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('creates a subscription Checkout Session with a test key', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_example');
    vi.stubEnv('STRIPE_PRICE_ID', 'price_example');
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ url: 'https://checkout.stripe.com/c/pay/test' }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const res = await handler(post());
    expect(res.status).toBe(200);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.stripe.com/v1/checkout/sessions');
    expect(String(init.body)).toContain('mode=subscription');
    expect(new Headers(init.headers).get('authorization')).toBe('Bearer sk_test_example');
  });
});
