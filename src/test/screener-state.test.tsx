import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { EmissionScreener } from '../pages/EmissionScreener';
import { BuybackScreener } from '../pages/BuybackScreener';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('screener state persistence', () => {
  it('sets a filter on EmissionScreener, unmounts, remounts with no query string, and expects the same filter to be restored', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/emission/screener']}>
        <EmissionScreener />
      </MemoryRouter>
    );

    // Set filter: click 'Layer 1' category chip
    const layer1Chip = screen.getByRole('button', { name: 'Layer 1' });
    fireEvent.click(layer1Chip);
    expect(layer1Chip).toHaveAttribute('aria-pressed', 'true');

    // Also set search query filter
    const searchInput = screen.getByLabelText(/search emission tokens/i);
    fireEvent.change(searchInput, { target: { value: 'Solana' } });
    expect(searchInput).toHaveValue('Solana');

    unmount();

    // Remount with no query string
    render(
      <MemoryRouter initialEntries={['/emission/screener']}>
        <EmissionScreener />
      </MemoryRouter>
    );

    // Filter should be restored
    const restoredLayer1Chip = screen.getByRole('button', { name: 'Layer 1' });
    expect(restoredLayer1Chip).toHaveAttribute('aria-pressed', 'true');

    const restoredSearchInput = screen.getByLabelText(/search emission tokens/i);
    expect(restoredSearchInput).toHaveValue('Solana');
  });

  it('restores BuybackScreener state when remounted with no query string', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/buyback/screener']}>
        <BuybackScreener />
      </MemoryRouter>
    );

    const searchInput = screen.getByLabelText(/search buyback tokens/i);
    fireEvent.change(searchInput, { target: { value: 'Arbitrum' } });
    expect(searchInput).toHaveValue('Arbitrum');

    unmount();

    render(
      <MemoryRouter initialEntries={['/buyback/screener']}>
        <BuybackScreener />
      </MemoryRouter>
    );

    const restoredSearchInput = screen.getByLabelText(/search buyback tokens/i);
    expect(restoredSearchInput).toHaveValue('Arbitrum');
  });
});
