import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { BuybackScreener } from '../pages/BuybackScreener';
import { CompareBuyback } from '../pages/CompareBuyback';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('Buyback Screener & Comparison', () => {
  it('renders BuybackScreener with real verified token buybacks', () => {
    render(
      <MemoryRouter initialEntries={['/buyback/screener']}>
        <BuybackScreener />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: /Token Buyback Analysis/i })).toBeInTheDocument();
    expect(screen.getByText(/Live Protocol Buybacks:/i)).toBeInTheDocument();

    // Check that real tokens with buyback appear (e.g. Ethereum or Solana)
    expect(screen.getAllByText(/Ethereum/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Solana/i).length).toBeGreaterThan(0);
  });

  it('renders CompareBuyback with real default tokens', () => {
    render(
      <MemoryRouter initialEntries={['/buyback/compare']}>
        <CompareBuyback />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: /Compare Token Buybacks/i })).toBeInTheDocument();
    expect(screen.getByText(/Live Protocol Buybacks:/i)).toBeInTheDocument();

    // Default comparison tokens should be real tokens
    expect(screen.getAllByText(/Ethereum/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Solana/i).length).toBeGreaterThan(0);
  });
});
