import React from 'react';
import { AlertCircle, CheckCircle, Eye } from 'lucide-react';

const CATEGORY_ICONS = {
  GROCERY: '🛒', ELECTRONICS: '💻', LUXURY: '💎',
  CRYPTO_EXCHANGE: '₿', ATM_WITHDRAWAL: '🏧', FUEL: '⛽',
  RESTAURANT: '🍽️', ONLINE_RETAIL: '📦', TRAVEL: '✈️', PHARMACY: '💊',
};

export default function TransactionCard({ tx, isNew, onClick }) {
  const isFraud = tx.label === 'FRAUDULENT';

  return (
    <div
      onClick={() => onClick && onClick(tx)}
      className={isNew ? 'animate-slide-in' : ''}
      style={{
        background: isFraud ? 'var(--red-bg)' : '#ffffff',
        border: `1px solid ${isFraud ? 'var(--red-dim)' : 'var(--border)'}`,
        borderLeft: `3px solid ${isFraud ? 'var(--red)' : 'var(--green)'}`,
        borderRadius: 6,
        padding: '10px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        cursor: 'pointer',
        transition: 'all 0.18s',
        ...(isFraud ? { animation: isNew ? 'pulse-red 1.5s ease-in-out 3' : 'none' } : {}),
      }}
      onMouseOver={e => { e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateX(2px)'; }}
      onMouseOut={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none'; }}
    >
      <span style={{ fontSize: 18 }}>{CATEGORY_ICONS[tx.merchant_category] || '💳'}</span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)' }}>
            {tx.user_id}
          </span>
          <span style={{ fontSize: 12, fontWeight: 700, color: isFraud ? 'var(--red)' : 'var(--green)' }}>
            ₹{tx.amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </span>
        </div>
        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2, display: 'flex', gap: 8 }}>
          <span>{tx.merchant_category.replace(/_/g, ' ')}</span>
          <span>·</span>
          <span>{tx.merchant_location}</span>
          {tx.is_foreign_location && <span style={{ color: 'var(--amber)', fontWeight: 600 }}>🌍 FOREIGN</span>}
        </div>
        {isFraud && tx.fraud_reason && (
          <div style={{ fontSize: 9, color: 'var(--red)', marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            ⚠ {tx.fraud_reason}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
        {isFraud ? <AlertCircle size={14} color="var(--red)" /> : <CheckCircle size={14} color="var(--green)" />}
        {tx.confidence !== undefined && (
          <span style={{ fontSize: 9, color: isFraud ? 'var(--red)' : 'var(--text-muted)' }}>
            {Math.round(tx.confidence * 100)}%
          </span>
        )}
        <Eye size={11} color="var(--text-muted)" style={{ marginTop: 2 }} />
      </div>
    </div>
  );
}
