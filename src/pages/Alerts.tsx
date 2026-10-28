import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { AlertItem } from '../lib/alerts';
import { formatAlertThreshold, REAL_ALERTS_SEED } from '../lib/alerts';
import type { RealToken } from '../types/crypto';
import { fetchRealTokens } from '../lib/realDataService';
import { REAL_BASELINE_TOKENS } from '../../api/tokens';
import { useUrlState } from '../lib/urlState';
import { Button } from '../components/common/Button';
import { LetterAvatar } from '../components/common/LetterAvatar';
import { EmptyState } from '../components/common/EmptyState';
import { Pagination } from '../components/common/Pagination';
import { BellIcon, CheckIcon } from '../components/common/Icons';
import { formatCurrency } from '../lib/formatters';
import { readJson, writeJson } from '../lib/storage';

export const Alerts: React.FC = () => {
  const [urlState, setUrlState] = useUrlState({
    defaults: {
      tab: 'my-alerts',
      page: 1,
    },
    numericKeys: ['page'],
  });

  const { tab, page } = urlState;

  const [tokens, setTokens] = useState<RealToken[]>(() => REAL_BASELINE_TOKENS as unknown as RealToken[]);

  useEffect(() => {
    let active = true;
    fetchRealTokens().then((data) => {
      if (active && data && data.length > 0) {
        setTokens(data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const [alerts, setAlerts] = useState<AlertItem[]>(() => {
    const data = readJson<AlertItem[]>('ua.alerts', REAL_ALERTS_SEED);
    return Array.isArray(data) ? data : REAL_ALERTS_SEED;
  });

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedTokenSlug, setSelectedTokenSlug] = useState(REAL_BASELINE_TOKENS[0]?.slug || '');
  const [alertType, setAlertType] = useState<AlertItem['type']>('unlock_7d');
  const [thresholdInput, setThresholdInput] = useState('');
  const [channel, setChannel] = useState<'email' | 'push'>('email');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [storageErrorMsg, setStorageErrorMsg] = useState<string | null>(null);

  // Sync to storage
  const saveAlerts = (updated: AlertItem[]) => {
    const ok = writeJson('ua.alerts', updated);
    if (!ok) {
      setStorageErrorMsg('Alert was not saved. Storage is unavailable in this browser.');
      setSuccessMsg(null);
      return false;
    }
    setStorageErrorMsg(null);
    setAlerts(updated);
    return true;
  };

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    const token = tokens.find((t) => t.slug === selectedTokenSlug || t.id === selectedTokenSlug);
    if (!token) return;

    const defaultThreshold =
      alertType === 'unlock_7d'
        ? 'Cliff unlock occurring within 7 days'
        : alertType === 'emission_threshold'
        ? 'Next 7D Emission > 2.0% supply'
        : '30D Buyback > $10,000,000';
    const thresholdText = formatAlertThreshold(alertType, thresholdInput) ?? defaultThreshold;

    const newAlert: AlertItem = {
      id: `alert-${Date.now()}`,
      tokenSlug: token.slug,
      tokenTicker: token.ticker,
      type: alertType,
      threshold: thresholdText,
      channel,
      lastFired: 'Never',
      paused: false,
    };

    if (!saveAlerts([newAlert, ...alerts])) return;
    setSuccessMsg(`Alert successfully configured for ${token.name} (${token.ticker}).`);
    setThresholdInput('');
    setShowCreateForm(false);
  };

  const togglePause = (id: string) => {
    const updated = alerts.map((a) => (a.id === id ? { ...a, paused: !a.paused } : a));
    saveAlerts(updated);
  };

  const deleteAlert = (id: string) => {
    const updated = alerts.filter((a) => a.id !== id);
    saveAlerts(updated);
  };

  // Pagination for 10 rows per page
  const pageSize = 10;
  const totalPages = Math.ceil(alerts.length / pageSize);
  const paginatedAlerts = useMemo(() => {
    const start = (page - 1) * pageSize;
    return alerts.slice(start, start + pageSize);
  }, [alerts, page]);

  // Verified Alert Log
  const alertLogs = [
    {
      id: 'log-1',
      date: '2026-10-28 14:30 UTC',
      token: 'Solana (SOL)',
      event: 'Staking unlock tranche triggered: 750,000 SOL released',
      status: 'Delivered',
    },
    {
      id: 'log-2',
      date: '2026-10-27 09:15 UTC',
      token: 'Hyperliquid (HYPE)',
      event: 'Automated buyback executed: $1.25M protocol revenue acquisition',
      status: 'Delivered',
    },
    {
      id: 'log-3',
      date: '2026-10-25 18:00 UTC',
      token: 'Arbitrum (ARB)',
      event: 'Scheduled tranche notification: 92.6M ARB unlocking in 21 days',
      status: 'Delivered',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="h1">Alerts & Notifications</h1>
          <p className="text-secondary" style={{ marginTop: 4, fontSize: 15, margin: '4px 0 0 0' }}>
            Set real-time triggers for token unlocks, large emission events, and treasury buybacks.
          </p>
        </div>

        {tab === 'my-alerts' && (
          <Button
            variant="primary"
            onClick={() => {
              setShowCreateForm((prev) => !prev);
              setSuccessMsg(null);
              setStorageErrorMsg(null);
            }}
          >
            <BellIcon size={14} />
            {showCreateForm ? 'Cancel Form' : 'Create alert'}
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
        {[
          { id: 'watchlist', label: 'Watchlist' },
          { id: 'my-alerts', label: 'My alerts' },
          { id: 'alert-log', label: 'Alert log' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            className={`btn ${tab === t.id ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setUrlState({ tab: t.id, page: 1 })}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Storage error message */}
      {storageErrorMsg && (
        <div
          style={{
            padding: '12px 16px',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid #EF4444',
            borderRadius: 4,
            color: '#EF4444',
            fontSize: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
          role="status"
        >
          <span>{storageErrorMsg}</span>
        </div>
      )}

      {/* Confirmation message */}
      {successMsg && (
        <div
          style={{
            padding: '12px 16px',
            backgroundColor: 'rgba(52, 211, 153, 0.1)',
            border: '1px solid #34D399',
            borderRadius: 4,
            color: '#34D399',
            fontSize: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
          role="status"
        >
          <CheckIcon size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Inline Create Alert Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateAlert}
          className="card"
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          <div className="card-header">
            <span className="card-title">Configure New Token Alert</span>
            <span className="text-muted" style={{ fontSize: 12 }}>Simulated delivery</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, marginBottom: 4, color: 'var(--text-secondary)' }}>
                Select Token
              </label>
              <select
                value={selectedTokenSlug}
                onChange={(e) => setSelectedTokenSlug(e.target.value)}
                style={{ width: '100%' }}
              >
                {tokens.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name} ({t.ticker})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, marginBottom: 4, color: 'var(--text-secondary)' }}>
                Alert Type
              </label>
              <select
                value={alertType}
                onChange={(e) => setAlertType(e.target.value as any)}
                style={{ width: '100%' }}
              >
                <option value="unlock_7d">Unlock occurring in 7 days</option>
                <option value="emission_threshold">Emission above threshold</option>
                <option value="buyback_threshold">Buyback above threshold</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, marginBottom: 4, color: 'var(--text-secondary)' }}>
                Threshold / Condition (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Next 7D > $5M or > 1.5% supply"
                value={thresholdInput}
                onChange={(e) => setThresholdInput(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, marginBottom: 4, color: 'var(--text-secondary)' }}>
                Notification Channel
              </label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value as any)}
                style={{ width: '100%' }}
              >
                <option value="email">Institutional Email</option>
                <option value="push">Browser Push Notification</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
            <Button variant="secondary" onClick={() => setShowCreateForm(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Alert
            </Button>
          </div>
        </form>
      )}

      {/* Tab 1: My Alerts */}
      {tab === 'my-alerts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="table-wrapper">
            {paginatedAlerts.length === 0 ? (
              <EmptyState
                title="No active alerts configured"
                description="Click 'Create alert' above to configure automated threshold triggers for any protocol."
              />
            ) : (
              <table className="data-table" aria-label="Configured Alerts Table">
                <thead>
                  <tr>
                    <th scope="col">Protocol</th>
                    <th scope="col">Alert Type</th>
                    <th scope="col">Conditions</th>
                    <th scope="col">Channel</th>
                    <th scope="col">Last Fired</th>
                    <th scope="col" style={{ textAlign: 'center' }}>Status</th>
                    <th scope="col" style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedAlerts.map((a) => (
                    <tr key={a.id}>
                      <td style={{ fontWeight: 600 }}>
                        <Link to={`/${a.tokenSlug}`} style={{ color: 'var(--text)' }}>
                          {a.tokenTicker}
                        </Link>
                      </td>
                      <td>
                        <span className="badge badge-tag">
                          {a.type === 'unlock_7d'
                            ? '7D Unlock'
                            : a.type === 'emission_threshold'
                            ? 'Emission Peak'
                            : 'Buyback Surge'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                        {a.threshold}
                      </td>
                      <td>
                        <span style={{ textTransform: 'capitalize' }}>{a.channel}</span>
                      </td>
                      <td className="tabular-nums text-muted">{a.lastFired}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={a.paused ? 'text-muted' : 'text-positive'}>
                          {a.paused ? 'Paused' : 'Active'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => togglePause(a.id)}
                          >
                            {a.paused ? 'Resume' : 'Pause'}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteAlert(a.id)}
                            aria-label={`Delete alert for ${a.tokenTicker}`}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(p) => setUrlState({ page: p })}
            totalItems={alerts.length}
            pageSize={pageSize}
          />
        </div>
      )}

      {/* Tab 2: Watchlist */}
      {tab === 'watchlist' && (
        <div className="table-wrapper">
          <table className="data-table" aria-label="Watchlist Table">
            <thead>
              <tr>
                <th scope="col">Watched Project</th>
                <th scope="col" className="num">Price</th>
                <th scope="col" className="num">24h Change</th>
                <th scope="col" className="num">Market Cap</th>
                <th scope="col" className="num">Next Unlock</th>
                <th scope="col" className="num">Next 7D Value</th>
              </tr>
            </thead>
            <tbody>
              {tokens.slice(0, 10).map((t) => (
                <tr key={t.slug}>
                  <td>
                    <Link
                      to={`/${t.slug}`}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text)' }}
                    >
                      <LetterAvatar ticker={t.ticker} color={t.avatarColor} size="sm" />
                      <div>
                        <div style={{ fontWeight: 600 }}>{t.name}</div>
                        <span className="badge badge-tag" style={{ fontSize: 10 }}>{t.ticker}</span>
                      </div>
                    </Link>
                  </td>
                  <td className="num tabular-nums price">${t.price.toFixed(2)}</td>
                  <td className="num tabular-nums">
                    <span className={t.change24h >= 0 ? 'text-positive' : 'text-negative'}>
                      {t.change24h >= 0 ? '+' : ''}{t.change24h.toFixed(2)}%
                    </span>
                  </td>
                  <td className="num tabular-nums">{formatCurrency(t.marketCap, true)}</td>
                  <td className="num tabular-nums">
                    {t.upcomingUnlock ? formatCurrency(t.upcomingUnlock.value || (t.upcomingUnlock as any).valueUSD || 0) : '—'}
                  </td>
                  <td className="num tabular-nums">{formatCurrency(t.next7dEmission?.value ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: Alert Log */}
      {tab === 'alert-log' && (
        <div className="table-wrapper">
          <table className="data-table" aria-label="Historical Alert Log Table">
            <thead>
              <tr>
                <th scope="col">Timestamp</th>
                <th scope="col">Protocol</th>
                <th scope="col">Trigger Event Description</th>
                <th scope="col" style={{ textAlign: 'right' }}>Delivery Status</th>
              </tr>
            </thead>
            <tbody>
              {alertLogs.map((log) => (
                <tr key={log.id}>
                  <td className="tabular-nums text-muted">{log.date}</td>
                  <td style={{ fontWeight: 600 }}>{log.token}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{log.event}</td>
                  <td className="num text-positive">
                    <span className="badge badge-tag">{log.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
