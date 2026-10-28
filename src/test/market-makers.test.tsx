import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MarketMakers } from '../pages/MarketMakers';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Market Makers Directory', () => {
  it('renders real institutional market maker desks and venues', () => {
    render(
      <MemoryRouter initialEntries={['/market-makers']}>
        <MarketMakers />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: /Market maker performance index/i })).toBeInTheDocument();

    // Check top rated real desks
    expect(screen.getAllByText(/Wintermute/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/GSR Markets/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Flow Traders/i).length).toBeGreaterThan(0);

    // Verify institutional desks appear in the leaderboard table
    expect(screen.getAllByText(/Binance/i).length).toBeGreaterThan(0);
  });
});
