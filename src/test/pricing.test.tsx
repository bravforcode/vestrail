import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Pricing } from '../pages/Pricing';

const setClipboard = (value: unknown) =>
  Object.defineProperty(navigator, 'clipboard', { value, configurable: true });

afterEach(() => setClipboard(undefined));

describe('Pricing voucher copy', () => {
  it('shows Copied after a successful write', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({ writeText });
    render(<Pricing />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy Voucher' }));
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith('DEMO-CODE');
  });

  it('tells the user when the clipboard write is rejected', async () => {
    setClipboard({ writeText: vi.fn().mockRejectedValue(new Error('denied')) });
    render(<Pricing />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy Voucher' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/copy failed/i);
  });

  it('tells the user when no clipboard API is available', async () => {
    render(<Pricing />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy Voucher' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/copy failed/i);
  });
});
