import React from 'react';
import { AlertTriangle } from 'lucide-react';

const SEVERITY_COLORS = {
  'Velocity Detector':    'var(--amber)',
  'Boyer-Moore':          'var(--blue)',
  'BM+Horspool':          '#00a3c4',
  'D&C Window Analysis':  '#7c3aed',
  'Decision Tree':        'var(--red)',
};

export default function AlertPanel({ alerts, onSelectTx }) {
  return (
    <div style={{ height: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {alerts.map((tx, i) => (
        <div
          key={`${tx.transaction_id}-${i}`}
          className="animate-fade-up"
          onClick={() => onSelectTx && onSelectTx(tx)}
          style={{
            background: 'var(--red-bg)',
            border: '1px solid var(--red-dim)',
            borderRadius: 6,
            padding: '10px 12px',
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
          onMouseOver={e => { e.currentTarget.style.boxShadow = '0 2px 10px rgba(229,62,62,0.15)'; }}
          onMouseOut={e => { e.currentTarget.style.boxShadow = 'none'; }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle size={12} color="var(--red)" />
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--red)' }}>FRAUD ALERT</span>
            </div>
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{tx.transaction_id}</span>
          </div>

          <div style={{ fontSize: 11, marginBottom: 6 }}>
            <span style={{ color: 'var(--text-secondary)' }}>{tx.user_id}</span>
            <span style={{ color: 'var(--text-muted)' }}> · </span>
            <span style={{ color: 'var(--red)', fontWeight: 700 }}>
              ₹{tx.amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
            <span style={{ color: 'var(--text-muted)' }}> · </span>
            <span style={{ color: 'var(--text-secondary)' }}>{tx.merchant_category}</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
            {(tx.triggered_by || []).map(algo => (
              <span key={algo} style={{
                fontSize: 9, padding: '2px 6px', borderRadius: 3,
                background: 'rgba(255,255,255,0.05)',
                border: `1px solid ${SEVERITY_COLORS[algo] || 'var(--border)'}`,
                color: SEVERITY_COLORS[algo] || 'var(--text-secondary)',
              }}>
                {algo}
              </span>
            ))}
          </div>

          {tx.fraud_reason && (
            <div style={{ fontSize: 9, color: 'var(--text-muted)', lineHeight: 1.5 }}>
              {tx.fraud_reason.slice(0, 180)}{tx.fraud_reason.length > 180 ? '…' : ''}
            </div>
          )}
        </div>
      ))}
      {alerts.length === 0 && (
        <div style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: 40, fontSize: 12 }}>
          No alerts yet
        </div>
      )}
    </div>
  );
}
