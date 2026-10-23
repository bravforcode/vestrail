import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Home } from '../pages/Home';
import { EmissionScreener } from '../pages/EmissionScreener';

const renderAt = (ui: React.ReactElement) =>
  render(<MemoryRouter initialEntries={['/']}>{ui}</MemoryRouter>);

describe('sortable table headers', () => {
  it('puts a native button inside each sortable header on Home', () => {
    const { container } = renderAt(<Home />);
    const headers = container.querySelectorAll('th.sortable');
    expect(headers.length).toBeGreaterThan(0);
    headers.forEach((th) => expect(th.querySelector('button')).not.toBeNull());
  });

  it('puts a native button inside each sortable header on Emission screener', () => {
    const { container } = renderAt(<EmissionScreener />);
    const headers = container.querySelectorAll('th.sortable');
    expect(headers.length).toBeGreaterThan(0);
    headers.forEach((th) => expect(th.querySelector('button')).not.toBeNull());
  });

  it('activates the sort through the header button and updates aria-sort', () => {
    renderAt(<Home />);
    const button = screen.getByRole('button', { name: /^Price/ });
    expect(button.closest('th')).toHaveAttribute('aria-sort', 'none');
    fireEvent.click(button);
    expect(button.closest('th')).toHaveAttribute('aria-sort', 'descending');
    fireEvent.click(button);
    expect(button.closest('th')).toHaveAttribute('aria-sort', 'ascending');
  });
});
