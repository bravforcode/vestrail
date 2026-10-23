// Vercel's Node runtime dispatches on named method exports; the default export stays for tests.
export const POST = handler;

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ status: 'error', reason: 'Method Not Allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ status: 'error', reason: 'Invalid JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!body || typeof body !== 'object' || !('plan' in body)) {
    return new Response(JSON.stringify({ status: 'error', reason: 'Invalid plan' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { plan } = body as { plan: unknown };
  if (plan !== 'team' && plan !== 'starter') {
    return new Response(JSON.stringify({ status: 'error', reason: 'Invalid plan' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  const priceEnvName = plan === 'team' ? 'STRIPE_PRICE_ID' : 'STRIPE_PRICE_ID_STARTER';
  const priceId = process.env[priceEnvName];

  const missing: string[] = [];
  if (!secretKey || secretKey.trim() === '') {
    missing.push('STRIPE_SECRET_KEY');
  }
  if (!priceId || priceId.trim() === '') {
    missing.push(priceEnvName);
  }

  if (missing.length > 0 || !secretKey || !priceId) {
    return new Response(JSON.stringify({ status: 'blocked', missing }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!secretKey.startsWith('sk_test_')) {
    return new Response(
      JSON.stringify({ status: 'blocked', reason: 'Live billing is disabled in this build' }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }

  const origin = new URL(req.url).origin;
  const params = new URLSearchParams();
  params.set('mode', 'subscription');
  params.set('line_items[0][price]', priceId);
  params.set('line_items[0][quantity]', '1');
  params.set('success_url', `${origin}/pricing?checkout=success`);
  params.set('cancel_url', `${origin}/pricing?checkout=cancel`);

  try {
    const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    if (!stripeRes.ok) {
      return new Response(JSON.stringify({ status: 'error' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const data = (await stripeRes.json()) as { url?: string };
    if (!data || typeof data.url !== 'string') {
      return new Response(JSON.stringify({ status: 'error' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ status: 'ok', url: data.url }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ status: 'error' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
