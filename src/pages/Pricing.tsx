import React, { useState } from 'react';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { CheckIcon, CopyIcon } from '../components/common/Icons';

export const Pricing: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<'Monthly' | 'Quarterly' | 'Annually'>('Monthly');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [enterpriseMessage, setEnterpriseMessage] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState<{
    type: 'status' | 'alert';
    message: string;
  } | null>(null);

  // Dynamic pricing based on billing cycle
  const prices = {
    Starter: billingCycle === 'Monthly' ? 29 : billingCycle === 'Quarterly' ? 24 : 19,
    Team: billingCycle === 'Monthly' ? 99 : billingCycle === 'Quarterly' ? 79 : 59,
  };

  const handleCopyCode = async () => {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText('DEMO-CODE');
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2500);
    } catch {
      setCopyStatus('failed');
    }
  };

  const handleCheckout = async (plan: 'starter' | 'team') => {
    setCheckoutNotice(null);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ plan }),
      });

      if (res.status === 200) {
        const data = await res.json().catch(() => null);
        if (data && typeof data.url === 'string') {
          window.location.assign(data.url);
          return;
        }
      }

      if (res.status === 503) {
        setCheckoutNotice({
          type: 'status',
          message: 'Billing is not configured for this deployment. No charge was made.',
        });
        return;
      }

      setCheckoutNotice({
        type: 'alert',
        message: 'Checkout failed. No charge was made.',
      });
    } catch {
      setCheckoutNotice({
        type: 'alert',
        message: 'Checkout failed. No charge was made.',
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 36, maxWidth: 1040, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Badge variant="mock">MOCK PRICING</Badge>
          <span className="badge badge-tag">Demonstration Tiers</span>
        </div>
        <h1 className="h1" style={{ fontSize: 28, lineHeight: '36px' }}>
          Predictable Intelligence for Institutional Desks
        </h1>
        <p className="text-secondary" style={{ marginTop: 8, fontSize: 16 }}>
          Comprehensive access to programmatic token vesting, historical emission APIs, and liquidity alerts.
        </p>

        {/* Billing Toggle */}
        <div style={{ display: 'inline-flex', marginTop: 24 }} className="segmented-control">
          {(['Monthly', 'Quarterly', 'Annually'] as const).map((cycle) => (
            <button
              key={cycle}
              type="button"
              className={`segmented-control-btn ${billingCycle === cycle ? 'active' : ''}`}
              onClick={() => setBillingCycle(cycle)}
            >
              {cycle} {cycle === 'Annually' ? '(Save 35%)' : ''}
            </button>
          ))}
        </div>
      </div>

      {checkoutNotice && (
        <div
          role={checkoutNotice.type}
          style={{
            padding: '12px 16px',
            borderRadius: 6,
            fontSize: 14,
            textAlign: 'center',
            backgroundColor:
              checkoutNotice.type === 'status'
                ? 'var(--surface-raised)'
                : 'rgba(239, 68, 68, 0.15)',
            border: `1px solid ${
              checkoutNotice.type === 'status' ? 'var(--border)' : '#EF4444'
            }`,
            color:
              checkoutNotice.type === 'status'
                ? 'var(--text-secondary)'
                : '#F87171',
          }}
        >
          {checkoutNotice.message}
        </div>
      )}

      {/* Plan Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 20,
        }}
      >
        {/* Starter Plan */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span className="card-title">Starter</span>
              <span className="text-muted" style={{ fontSize: 12 }}>Individual</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 16 }}>
              <span className="h1 tabular-nums" style={{ fontSize: 32 }}>
                ${prices.Starter}
              </span>
              <span className="text-muted" style={{ fontSize: 13 }}>/ month</span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
              Essential token unlock radar and basic notification thresholds for independent analysts.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckIcon size={14} style={{ color: '#34D399' }} />
                <span>Up to 15 active watchlist alerts</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckIcon size={14} style={{ color: '#34D399' }} />
                <span>Standard CSV table exports</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckIcon size={14} style={{ color: '#34D399' }} />
                <span>12-month forward emission horizons</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckIcon size={14} style={{ color: '#34D399' }} />
                <span>Daily digest email notifications</span>
              </div>
            </div>
          </div>
          <Button
            variant="secondary"
            style={{ width: '100%' }}
            onClick={() => handleCheckout('starter')}
          >
            Select Starter Plan
          </Button>
        </div>

        {/* Team Plan (Most Popular) */}
        <div
          className="card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderColor: 'var(--accent)',
            position: 'relative',
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span className="card-title" style={{ color: 'var(--accent-bright)' }}>
                Team
              </span>
              <Badge variant="new">Most popular</Badge>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 16 }}>
              <span className="h1 tabular-nums" style={{ fontSize: 32, color: 'var(--accent-bright)' }}>
                ${prices.Team}
              </span>
              <span className="text-muted" style={{ fontSize: 13 }}>/ month</span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
              Advanced multi-seat analytics, historical vesting data, and low-latency webhook delivery.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckIcon size={14} style={{ color: 'var(--accent-bright)' }} />
                <span>Unlimited watchlist allocations & alerts</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckIcon size={14} style={{ color: 'var(--accent-bright)' }} />
                <span>REST & WebSocket sandbox endpoints</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckIcon size={14} style={{ color: 'var(--accent-bright)' }} />
                <span>Full historical schedule archives since 2021</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckIcon size={14} style={{ color: 'var(--accent-bright)' }} />
                <span>Priority desk customer support</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckIcon size={14} style={{ color: 'var(--accent-bright)' }} />
                <span>Market maker liquidity depth telemetry</span>
              </div>
            </div>
          </div>
          <Button
            variant="primary"
            style={{ width: '100%' }}
            onClick={() => handleCheckout('team')}
          >
            Start Team Access
          </Button>
        </div>

        {/* Enterprise Plan */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span className="card-title">Enterprise</span>
              <span className="badge badge-tag">Institutional</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 16 }}>
              <span className="h1" style={{ fontSize: 32 }}>Custom</span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
              Bespoke telemetry for funds, market makers, exchanges, and automated trading infrastructure.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckIcon size={14} style={{ color: '#34D399' }} />
                <span>Dedicated RPC nodes & unthrottled API limits</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckIcon size={14} style={{ color: '#34D399' }} />
                <span>Commercial distribution license</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckIcon size={14} style={{ color: '#34D399' }} />
                <span>Custom contract verification pipelines</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckIcon size={14} style={{ color: '#34D399' }} />
                <span>99.99% enterprise SLA guarantee</span>
              </div>
            </div>
          </div>
          <div>
            {enterpriseMessage ? (
              <div
                style={{
                  padding: 10,
                  background: 'var(--surface-raised)',
                  border: '1px solid var(--border)',
                  borderRadius: 4,
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                  textAlign: 'center',
                }}
              >
                Inquiries routed to sales desk placeholder.
              </div>
            ) : (
              <Button
                variant="outline"
                style={{ width: '100%' }}
                onClick={() => setEnterpriseMessage(true)}
              >
                Contact Sales Desk
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Promo Code Block */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-heading)' }}>
            Institutional Demo Voucher
          </div>
          <div className="text-secondary" style={{ fontSize: 13, marginTop: 2 }}>
            Use this code during evaluation onboarding for 30-day extended telemetry.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <code
            style={{
              padding: '6px 12px',
              backgroundColor: 'var(--surface-raised)',
              border: '1px solid var(--border)',
              borderRadius: 4,
              fontSize: 14,
              color: 'var(--accent-bright)',
            }}
          >
            DEMO-CODE
          </code>
          <Button variant="secondary" size="sm" onClick={handleCopyCode}>
            <CopyIcon size={14} />
            {copyStatus === 'copied' ? 'Copied' : 'Copy Voucher'}
          </Button>
        </div>
        {copyStatus === 'failed' && (
          <p role="alert" style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
            Copy failed. Select DEMO-CODE and copy it by hand.
          </p>
        )}
      </div>

      {/* Terms Line */}
      <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={termsAgreed}
            onChange={(e) => setTermsAgreed(e.target.checked)}
          />
          <span>Placeholder terms text. I acknowledge the illustrative demonstration terms.</span>
        </label>
      </div>
    </div>
  );
};
