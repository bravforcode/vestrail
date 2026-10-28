import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { TokenDetail } from '../pages/TokenDetail';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('TokenDetail Page with Real Tokens', () => {
  it('renders real Solana token details properly', async () => {
    render(
      <MemoryRouter initialEntries={['/solana']}>
        <Routes>
          <Route path="/:token/*" element={<TokenDetail />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText(/Fundamentals/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Solana/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/SOL/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Released Supply/i)).toBeInTheDocument();
  });

  it('renders real Arbitrum token details properly', async () => {
    render(
      <MemoryRouter initialEntries={['/arbitrum']}>
        <Routes>
          <Route path="/:token/*" element={<TokenDetail />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText(/Fundamentals/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Arbitrum/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/ARB/i).length).toBeGreaterThan(0);
  });

  it('renders token details when navigated by ticker symbol (e.g. /arb or /SOL)', async () => {
    render(
      <MemoryRouter initialEntries={['/arb']}>
        <Routes>
          <Route path="/:token/*" element={<TokenDetail />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText(/Fundamentals/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Arbitrum/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/ARB/i).length).toBeGreaterThan(0);
  });

  it('shows not found error for invalid token slug', () => {
    render(
      <MemoryRouter initialEntries={['/nonexistent-token-xyz']}>
        <Routes>
          <Route path="/:token/*" element={<TokenDetail />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: /Token not found/i })).toBeInTheDocument();
  });
});
