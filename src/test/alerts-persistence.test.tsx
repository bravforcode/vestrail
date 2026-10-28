import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Alerts } from '../pages/Alerts';
import { REAL_ALERTS_SEED } from '../lib/alerts';
import { REAL_BASELINE_TOKENS } from '../../api/tokens';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('alerts persistence', () => {
  it('creates an alert, unmounts, remounts Alerts, and expects the alert to still be listed', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/alerts']}>
        <Alerts />
      </MemoryRouter>
    );

    // Open create alert form
    fireEvent.click(screen.getByRole('button', { name: /create alert/i }));

    // Select a token not already in REAL_ALERTS_SEED (e.g. BTC)
    const targetToken = REAL_BASELINE_TOKENS.find(
      (t) => !REAL_ALERTS_SEED.some((a) => a.tokenSlug === t.slug)
    )!;
    const select = screen.getAllByRole('combobox')[0];
    fireEvent.change(select, { target: { value: targetToken.slug } });

    // Submit form
    fireEvent.click(screen.getByRole('button', { name: /save alert/i }));

    // Verify alert appears in table
    expect(screen.getByRole('link', { name: targetToken.ticker })).toBeInTheDocument();

    unmount();

    // Remount Alerts
    render(
      <MemoryRouter initialEntries={['/alerts']}>
        <Alerts />
      </MemoryRouter>
    );

    // Alert should still be listed
    expect(screen.getByRole('link', { name: targetToken.ticker })).toBeInTheDocument();
  });

  it('falls back to the seed without throwing when ua.alerts is corrupt', () => {
    localStorage.setItem('ua.alerts', '{broken json');

    expect(() =>
      render(
        <MemoryRouter initialEntries={['/alerts']}>
          <Alerts />
        </MemoryRouter>
      )
    ).not.toThrow();

    // Seed alert token ticker should be present
    expect(screen.getByText(REAL_ALERTS_SEED[0].tokenTicker)).toBeInTheDocument();
  });

  it('shows status message when storage write fails', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });

    render(
      <MemoryRouter initialEntries={['/alerts']}>
        <Alerts />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /create alert/i }));
    fireEvent.click(screen.getByRole('button', { name: /save alert/i }));

    const statusMsg = screen.getByRole('status');
    expect(statusMsg).toHaveTextContent(
      'Alert was not saved. Storage is unavailable in this browser.'
    );
  });
});
