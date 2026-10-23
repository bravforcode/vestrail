import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Home } from '../pages/Home';

// Every token's cliff unlock is 20 days out, so the 7D window is empty and the 30D window is not.
vi.mock('../data/mock', async (importOriginal) => {
  const original = await importOriginal<typeof import('../data/mock')>();
  return {
    ...original,
    mockData: {
      ...original.mockData,
      tokens: original.mockData.tokens.map((t) =>
        t.upcomingUnlock ? { ...t, upcomingUnlock: { ...t.upcomingUnlock, days: 20 } } : t
      ),
    },
  };
});

const cliffCard = () => screen.getByText('Cliff unlocks').closest('.card') as HTMLElement;

describe('Home cliff card empty state', () => {
  it('shows an empty message when no cliff unlock falls inside the 7D window', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Home />
      </MemoryRouter>
    );
    fireEvent.click(within(cliffCard()).getByRole('button', { name: 'Next 7D' }));
    expect(within(cliffCard()).getByText('No cliff unlocks in the next 7 days.')).toBeInTheDocument();
    expect(within(cliffCard()).queryAllByRole('link')).toHaveLength(0);
  });

  it('lists tokens again when the 30D window contains them', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Home />
      </MemoryRouter>
    );
    fireEvent.click(within(cliffCard()).getByRole('button', { name: 'Next 30D' }));
    expect(within(cliffCard()).queryByText(/No cliff unlocks/)).not.toBeInTheDocument();
    expect(within(cliffCard()).queryAllByRole('link').length).toBeGreaterThan(0);
  });
});
