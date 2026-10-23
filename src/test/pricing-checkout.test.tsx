import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Pricing } from '../pages/Pricing';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Pricing checkout', () => {
  it('shows a blocked notice and no redirect when billing is not configured', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ status: 'blocked' }), { status: 503 }));
    vi.stubGlobal('fetch', fetchMock);
    render(<Pricing />);
    fireEvent.click(screen.getByRole('button', { name: 'Start Team Access' }));
    expect(await screen.findByRole('status')).toHaveTextContent(/billing is not configured/i);
    expect(fetchMock).toHaveBeenCalledWith('/api/checkout', expect.objectContaining({ method: 'POST' }));
  });
});
