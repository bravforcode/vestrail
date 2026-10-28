import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Home } from '../pages/Home';
import { REAL_BASELINE_TOKENS } from '../../api/tokens';

const renderHome = () =>
  render(
    <MemoryRouter initialEntries={['/']}>
      <Home />
    </MemoryRouter>
  );

const cliffCard = () => screen.getByText('Cliff unlocks').closest('.card') as HTMLElement;
const linearCard = () => screen.getByText('Linear unlocks').closest('.card') as HTMLElement;

const expectedCliffHrefs = (maxDays: number) =>
  REAL_BASELINE_TOKENS
    .filter((t) => t.upcomingUnlock?.type === 'cliff' && (t.upcomingUnlock.days ?? t.upcomingUnlock.daysRemaining) <= maxDays)
    .slice(0, 4)
    .map((t) => `/${t.slug}`);

const cardHrefs = (card: HTMLElement) =>
  within(card)
    .queryAllByRole('link')
    .map((a) => a.getAttribute('href'));

describe('Home cliff card window toggle', () => {
  it('Next 7D lists only cliff unlocks within 7 days', () => {
    renderHome();
    fireEvent.click(within(cliffCard()).getByRole('button', { name: 'Next 7D' }));
    expect(cardHrefs(cliffCard())).toEqual(expectedCliffHrefs(7));
  });

  it('Next 30D lists cliff unlocks within 30 days', () => {
    renderHome();
    fireEvent.click(within(cliffCard()).getByRole('button', { name: 'Next 30D' }));
    expect(cardHrefs(cliffCard())).toEqual(expectedCliffHrefs(30));
  });
});

describe('Home linear "See more" link', () => {
  it('passes the screener Linear value so the segmented control matches', () => {
    renderHome();
    const href = within(linearCard()).getByRole('link', { name: 'See more' }).getAttribute('href');
    expect(href).toBe('/emission/screener?unlock-type=Linear');
  });
});

describe('Home logged-out table footer', () => {
  it('reports only the rows the viewer can see', () => {
    renderHome();
    expect(screen.getByText(`1 – 5 of ${REAL_BASELINE_TOKENS.length}`)).toBeInTheDocument();
  });
});
