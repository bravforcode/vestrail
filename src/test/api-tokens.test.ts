import { describe, it, expect } from 'vitest';
import tokensHandler from '../../api/tokens';
import tokenDetailHandler from '../../api/token-detail';
import buybacksHandler from '../../api/buybacks';
import mmHandler from '../../api/market-makers';

describe('Edge API Proxies', () => {
  it('api/tokens returns HTTP 200 with JSON payload of real tokens', async () => {
    const req = new Request('http://localhost/api/tokens', { method: 'GET' });
    const res = await tokensHandler(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
    expect(data[0].symbol).toBeDefined();
    expect(data[0].price).toBeGreaterThan(0);
  });

  it('api/token-detail returns HTTP 200 for valid token slug or symbol', async () => {
    const reqSlug = new Request('http://localhost/api/token-detail?token=arbitrum', { method: 'GET' });
    const resSlug = await tokenDetailHandler(reqSlug);
    expect(resSlug.status).toBe(200);
    const dataSlug = await resSlug.json();
    expect(dataSlug.symbol).toBe('ARB');

    const reqSymbol = new Request('http://localhost/api/token-detail?token=sol', { method: 'GET' });
    const resSymbol = await tokenDetailHandler(reqSymbol);
    expect(resSymbol.status).toBe(200);
    const dataSymbol = await resSymbol.json();
    expect(dataSymbol.symbol).toBe('SOL');
  });

  it('api/token-detail returns 400 for missing token and 404 for unknown token', async () => {
    const reqMissing = new Request('http://localhost/api/token-detail', { method: 'GET' });
    const resMissing = await tokenDetailHandler(reqMissing);
    expect(resMissing.status).toBe(400);

    const reqUnknown = new Request('http://localhost/api/token-detail?token=unknown-coin-xyz', { method: 'GET' });
    const resUnknown = await tokenDetailHandler(reqUnknown);
    expect(resUnknown.status).toBe(404);
  });

  it('api/token-detail rejects non-GET methods with 405', async () => {
    const reqPost = new Request('http://localhost/api/token-detail?token=solana', { method: 'POST' });
    const resPost = await tokenDetailHandler(reqPost);
    expect(resPost.status).toBe(405);
  });

  it('api/buybacks returns HTTP 200 with JSON payload of real protocol buybacks', async () => {
    const req = new Request('http://localhost/api/buybacks', { method: 'GET' });
    const res = await buybacksHandler(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
    expect(data[0].fee30d).toBeGreaterThan(0);
  });

  it('api/market-makers returns HTTP 200 with JSON payload of institutional desks', async () => {
    const req = new Request('http://localhost/api/market-makers', { method: 'GET' });
    const res = await mmHandler(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
    expect(data[0].name).toBeDefined();
  });
});
