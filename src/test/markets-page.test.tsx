import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Markets } from '../pages/Markets';

const row = {
  slug: 'bitcoin',
  ticker: 'BTC',
  name: 'Bitcoin',
  rank: 1,
  price: 60000,
  marketCap: 1.2e12,
  fdv: 1.26e12,
  volume24h: 3e10,
  circulatingSupply: 19.9e6,
  totalSupply: 21e6,
  maxSupply: 21e6,
  change24h: 1.5,
};

const renderPage = () =>
  render(
    <MemoryRouter>
      <Markets />
    </MemoryRouter>,
  );

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Markets page (CoinGecko data)', () => {
  it('renders real rows and the CoinGecko attribution when the API succeeds', async () => {
    const body = { status: 'ok', attribution: 'Powered by CoinGecko', rows: [row] };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    renderPage();
    expect(await screen.findByText('Bitcoin')).toBeInTheDocument();
    expect(screen.getByText('Powered by CoinGecko')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/api/markets', expect.anything());
  });

  it('shows an error message and no numbers when the API fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 'error', reason: 'upstream' }), { status: 502 })),
    );
    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent(/market data is unavailable/i);
    expect(screen.queryByText('Bitcoin')).toBeNull();
  });
});
