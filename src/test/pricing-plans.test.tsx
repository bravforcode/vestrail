import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Pricing } from '../pages/Pricing';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Pricing plans', () => {
  it('disables the self-serve plans and makes no billing request', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    render(<Pricing />);
    const plans = screen.getAllByRole('button', { name: 'Not available yet' });
    expect(plans).toHaveLength(2);
    plans.forEach((plan) => expect(plan).toBeDisabled());
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
