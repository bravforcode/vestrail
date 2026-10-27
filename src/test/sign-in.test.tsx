import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { SignIn } from '../pages/SignIn';
import { loadSession } from '../lib/session';

const renderPage = (from?: string) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: '/auth/signin', state: from ? { from } : null }]}>
      <Routes>
        <Route path="/auth/signin" element={<SignIn />} />
        <Route path="/" element={<p>home page</p>} />
        <Route path="/alerts" element={<p>alerts page</p>} />
      </Routes>
    </MemoryRouter>,
  );

const fillAndSubmit = (password: string) => {
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'user@example.com' } });
  fireEvent.change(screen.getByLabelText(/password/i), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  sessionStorage.clear();
  localStorage.clear();
});

describe('sign-in without auth configuration', () => {
  it('shows a blocked notice, disables submit, and sends nothing', () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    renderPage();
    expect(screen.getByRole('status')).toHaveTextContent(/sign-in is not configured/i);
    expect(screen.getByRole('button', { name: /sign in/i })).toBeDisabled();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('sign-in with auth configuration', () => {
  it('posts the password grant with the anon key and stores the session on success', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test');
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ access_token: 'token-test', expires_in: 3600 }), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    renderPage();
    fillAndSubmit('hunter2');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://example.supabase.co/auth/v1/token?grant_type=password');
    expect(new Headers(init.headers).get('apikey')).toBe('anon-test');
    await waitFor(() => expect(loadSession()?.accessToken).toBe('token-test'));
    expect(loadSession()?.expiresAt).toBeGreaterThan(Date.now());
  });

  it('returns to the requested page after sign-in', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ access_token: 'token-test' }), { status: 200 })),
    );
    renderPage('/alerts');
    fillAndSubmit('hunter2');
    expect(await screen.findByText('alerts page')).toBeInTheDocument();
  });

  it('ignores an off-site return target and goes home', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ access_token: 'token-test' }), { status: 200 })),
    );
    renderPage('//evil.example');
    fillAndSubmit('hunter2');
    expect(await screen.findByText('home page')).toBeInTheDocument();
  });

  it('shows an error and stores no session when credentials are rejected', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 400 })));
    renderPage();
    fillAndSubmit('wrong');
    expect(await screen.findByRole('alert')).toHaveTextContent(/invalid email or password/i);
    expect(loadSession()).toBeNull();
    expect(sessionStorage.getItem('ua.auth')).toBeNull();
  });
});
