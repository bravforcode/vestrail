import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';

describe('Route Navigation', () => {
  it('renders Home on route "/" and shows title', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /token unlocks/i })).toBeInTheDocument();
  });

  it('renders Emission Screener on "/emission/screener"', () => {
    render(
      <MemoryRouter initialEntries={['/emission/screener']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /emission analysis/i })).toBeInTheDocument();
  });

  it('renders Crypto Market Emission on "/emission/crypto-market"', () => {
    render(
      <MemoryRouter initialEntries={['/emission/crypto-market']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /crypto market emission/i })).toBeInTheDocument();
  });

  it('renders Compare Emission on "/emission/compare"', () => {
    render(
      <MemoryRouter initialEntries={['/emission/compare']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /compare emission/i })).toBeInTheDocument();
  });

  it('renders Compare Inflation on "/emission/inflation"', () => {
    render(
      <MemoryRouter initialEntries={['/emission/inflation']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /compare inflation/i })).toBeInTheDocument();
  });

  it('renders Buyback Screener on "/buyback/screener"', () => {
    render(
      <MemoryRouter initialEntries={['/buyback/screener']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /token buyback analysis/i })).toBeInTheDocument();
  });

  it('renders Compare Buyback on "/buyback/compare"', () => {
    render(
      <MemoryRouter initialEntries={['/buyback/compare']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /compare token buybacks/i })).toBeInTheDocument();
  });

  it('renders Market Makers on "/market-makers"', () => {
    render(
      <MemoryRouter initialEntries={['/market-makers']}>
        <App />
      </MemoryRouter>
    );
    expect(
      screen.getByRole('heading', { name: /market maker performance index/i })
    ).toBeInTheDocument();
  });

  it('renders Alerts on "/alerts"', () => {
    render(
      <MemoryRouter initialEntries={['/alerts']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /alerts & notifications/i })).toBeInTheDocument();
  });

  it('renders Pricing on "/pricing"', () => {
    render(
      <MemoryRouter initialEntries={['/pricing']}>
        <App />
      </MemoryRouter>
    );
    expect(
      screen.getByRole('heading', { name: /predictable intelligence for institutional desks/i })
    ).toBeInTheDocument();
  });

  it('renders Sign In on "/auth/signin"', () => {
    render(
      <MemoryRouter initialEntries={['/auth/signin']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /sign in to unlock atlas/i })).toBeInTheDocument();
  });

  it('renders Token Detail Overview for a valid token slug like "/aetheris"', () => {
    render(
      <MemoryRouter initialEntries={['/aetheris']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'Aetheris' })).toBeInTheDocument();
  });

  it('renders "Token not found" for an unknown token slug', () => {
    render(
      <MemoryRouter initialEntries={['/non-existent-token-xyz']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /token not found/i })).toBeInTheDocument();
  });

  it('renders 404 page with home link on unknown route', () => {
    render(
      <MemoryRouter initialEntries={['/completely/unknown/route/path']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /return to dashboard/i })).toBeInTheDocument();
  });
});
