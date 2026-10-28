import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { LogoMark } from '../components/common/Icons';
import { saveSession } from '../lib/session';

declare global {
  interface ImportMeta {
    readonly env: Record<string, string | undefined>;
  }
}

export const SignIn: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const requested = (location.state as { from?: string } | null)?.from;
  // Only same-app paths: reject protocol-relative or absolute targets.
  const from = requested && requested.startsWith('/') && !requested.startsWith('//') ? requested : '/';

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const isConfigured = Boolean(supabaseUrl?.trim() && supabaseAnonKey?.trim());

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConfigured || !supabaseUrl || !supabaseAnonKey) {
      return;
    }

    setErrorMessage(null);
    setLoading(true);

    const baseUrl = supabaseUrl.trim().replace(/\/+$/, '');
    const endpoint = `${baseUrl}/auth/v1/token?grant_type=password`;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          apikey: supabaseAnonKey.trim(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (res.status === 200) {
        const data = await res.json().catch(() => null);
        if (data && typeof data.access_token === 'string') {
          saveSession({
            accessToken: data.access_token,
            refreshToken: typeof data.refresh_token === 'string' ? data.refresh_token : null,
            expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000,
          });
          navigate(from, { replace: true });
          return;
        }
      }

      if (res.status === 400 || res.status === 401) {
        setErrorMessage('Invalid email or password.');
      } else {
        setErrorMessage('Sign-in is unavailable right now.');
      }
    } catch {
      setErrorMessage('Sign-in is unavailable right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        padding: '24px 16px',
      }}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 400,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', marginBottom: 12 }}>
            <LogoMark size={36} />
          </div>
          <h1 className="h1" style={{ fontSize: 20 }}>
            Sign In to Vestrail
          </h1>
          <p className="text-secondary" style={{ fontSize: 13, marginTop: 4, margin: '4px 0 0 0' }}>
            Enter your institutional credentials to access your account.
          </p>
        </div>

        {!isConfigured && (
          <div
            role="status"
            style={{
              padding: '10px 12px',
              borderRadius: 4,
              fontSize: 13,
              backgroundColor: 'var(--surface-raised)',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
            }}
          >
            Sign-in is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable it.
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            style={{
              padding: '10px 12px',
              borderRadius: 4,
              fontSize: 13,
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid #EF4444',
              color: '#F87171',
            }}
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label
              htmlFor="signin-email"
              style={{ display: 'block', fontSize: 13, marginBottom: 4, color: 'var(--text-secondary)' }}
            >
              Email
            </label>
            <input
              id="signin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: '100%' }}
              required
            />
          </div>

          <div>
            <label
              htmlFor="signin-password"
              style={{ display: 'block', fontSize: 13, marginBottom: 4, color: 'var(--text-secondary)' }}
            >
              Password
            </label>
            <input
              id="signin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%' }}
              required
            />
          </div>

          <Button
            variant="primary"
            type="submit"
            disabled={!isConfigured || loading}
            style={{ width: '100%', marginTop: 8 }}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </Button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '4px 0' }}>
          <div style={{ flex: 1, height: 1, backgroundColor: 'var(--border)' }} />
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>OR</span>
          <div style={{ flex: 1, height: 1, backgroundColor: 'var(--border)' }} />
        </div>

        <Button
          variant="secondary"
          type="button"
          onClick={() => {
            saveSession({
              accessToken: 'demo-guest-token',
              refreshToken: null,
              expiresAt: Date.now() + 86400000,
            });
            navigate(from, { replace: true });
          }}
          style={{ width: '100%' }}
        >
          Explore as Demo / Guest
        </Button>

        <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
          Note: Sign-in authenticates against your configured Supabase authentication service.
        </div>
      </div>
    </div>
  );
};
