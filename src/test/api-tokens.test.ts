import { describe, it, expect } from 'vitest';
import tokensHandler from '../../api/tokens';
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
