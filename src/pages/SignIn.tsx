import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { LogoMark } from '../components/common/Icons';

export const SignIn: React.FC = () => {
  const [email, setEmail] = useState('demo@unlockatlas.local');
  const [password, setPassword] = useState('password123');
  const navigate = useNavigate();

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem('ua.session', '1');
    } catch {
      // ignore
    }
    navigate('/');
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
            Sign In to Unlock Atlas
          </h1>
          <p className="text-secondary" style={{ fontSize: 13, marginTop: 4, margin: '4px 0 0 0' }}>
            Simulation session sandbox authentication.
          </p>
        </div>

        <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, marginBottom: 4, color: 'var(--text-secondary)' }}>
              Institutional Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: '100%' }}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, marginBottom: 4, color: 'var(--text-secondary)' }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%' }}
              required
            />
          </div>

          <Button variant="primary" type="submit" style={{ width: '100%', marginTop: 8 }}>
            Sign In (Activate Session)
          </Button>
        </form>

        <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
          Note: This is a client-side mock session. No credentials or data are sent to any external server.
        </div>
      </div>
    </div>
  );
};
