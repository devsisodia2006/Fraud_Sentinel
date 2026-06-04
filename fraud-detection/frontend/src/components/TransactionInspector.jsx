import React from 'react';
import { X, CheckCircle, AlertCircle, GitBranch, Search, Cpu, TreePine, ChevronRight } from 'lucide-react';

const STAGES = [
  {
    num: 1, key: 'velocity', icon: <GitBranch size={16} />,
    name: 'Merge Sort — Velocity Detection',
    algoKey: 'Velocity Detector',
    color: '#3182ce', bg: 'rgba(49,130,206,0.08)', border: 'rgba(49,130,206,0.25)',
    complexity: 'O(n log n)',
    description: 'Sorts user transaction history by timestamp, then scans for burst micro-transactions within a 60-second window.',
  },
  {
    num: 2, key: 'pattern', icon: <Search size={16} />,
    name: 'Boyer-Moore + Horspool — Signature Match',
    algoKey: 'Boyer-Moore',
    algoKey2: 'BM+Horspool',
    color: '#d69e2e', bg: 'rgba(214,158,46,0.08)', border: 'rgba(214,158,46,0.25)',
    complexity: 'O(n/m) avg',
    description: 'Encodes the transaction sequence as a symbol string and searches for matches against 6 known fraud patterns.',
  },
  {
    num: 3, key: 'dc', icon: <Cpu size={16} />,
    name: 'Divide & Conquer — Window Anomaly',
    algoKey: 'D&C Window Analysis',
    color: '#7c3aed', bg: 'rgba(124,58,237,0.08)', border: 'rgba(124,58,237,0.25)',
    complexity: 'O(n log n)',
    description: 'Recursively splits the recent 20 transactions into sub-windows, scores each for variance, foreign ratio, and luxury spend.',
  },
  {
    num: 4, key: 'dt', icon: <TreePine size={16} />,
    name: 'Decision Tree — Binary Classifier',
    algoKey: 'Decision Tree',
    color: '#059669', bg: 'rgba(5,150,105,0.08)', border: 'rgba(5,150,105,0.25)',
    complexity: 'O(depth)',
    description: 'Evaluates 5 decision nodes: amount vs 30-day avg, foreign location, high-risk category, password change, new account.',
  },
];

const CATEGORY_ICONS = {
  GROCERY: '🛒', ELECTRONICS: '💻', LUXURY: '💎',
  CRYPTO_EXCHANGE: '₿', ATM_WITHDRAWAL: '🏧', FUEL: '⛽',
  RESTAURANT: '🍽️', ONLINE_RETAIL: '📦', TRAVEL: '✈️', PHARMACY: '💊',
};

export default function TransactionInspector({ tx, onClose }) {
  if (!tx) return null;

  const isFraud = tx.label === 'FRAUDULENT';
  const triggered = tx.triggered_by || [];

  function stageStatus(stage) {
    // Check if any of this stage's algorithm keys appear in triggered_by
    const keys = [stage.algoKey, stage.algoKey2].filter(Boolean);
    const found = triggered.find(t => keys.some(k => t.includes(k.split(' ')[0]) || t === k));
    return found ? 'flagged' : 'clear';
  }

  // Extract the reason for a particular stage from fraud_reason
  function stageReason(stage) {
    if (!tx.fraud_reason) return null;
    const parts = tx.fraud_reason.split(' || ');
    const keys = [stage.algoKey, stage.algoKey2].filter(Boolean);
    const relevant = triggered.filter(t => keys.some(k => t.includes(k.split(' ')[0]) || t === k));
    if (relevant.length === 0) return null;
    // Find any reason containing clue words
    const clues = { 'velocity': 'Velocity', 'pattern': 'Fraud pattern', 'dc': 'D&C', 'dt': 'DT:' };
    return parts.find(p => p.includes(clues[stage.key])) || parts[0] || null;
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end',
    }}>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(2px)' }}
      />

      {/* Drawer */}
      <div className="animate-slide-modal" style={{
        position: 'relative', zIndex: 1,
        width: 480, height: '100vh', overflowY: 'auto',
        background: '#ffffff', boxShadow: '-8px 0 40px rgba(0,0,0,0.15)',
        display: 'flex', flexDirection: 'column',
      }}>

        {/* Drawer header */}
        <div style={{
          padding: '20px 24px 16px',
          borderBottom: '1px solid var(--border)',
          background: isFraud ? 'rgba(229,62,62,0.04)' : 'rgba(5,150,105,0.04)',
          position: 'sticky', top: 0, zIndex: 2,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                {isFraud
                  ? <AlertCircle size={16} color="#e53e3e" />
                  : <CheckCircle size={16} color="#059669" />
                }
                <span style={{
                  fontSize: 11, fontWeight: 700, letterSpacing: '0.1em',
                  color: isFraud ? '#e53e3e' : '#059669',
                }}>
                  {isFraud ? 'FRAUD DETECTED' : 'TRANSACTION CLEAR'}
                </span>
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
                Pipeline Analysis — {tx.transaction_id}
              </div>
            </div>
            <button onClick={onClose} style={{
              background: 'none', border: '1px solid var(--border)', borderRadius: 6,
              padding: '4px 8px', cursor: 'pointer', color: 'var(--text-muted)',
              display: 'flex', alignItems: 'center',
            }}>
              <X size={14} />
            </button>
          </div>
        </div>

        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Transaction summary card */}
          <div style={{
            background: isFraud ? 'var(--red-bg)' : 'var(--green-bg)',
            border: `1px solid ${isFraud ? 'var(--red-dim)' : 'var(--green-dim)'}`,
            borderRadius: 10, padding: '14px 16px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 22 }}>{CATEGORY_ICONS[tx.merchant_category] || '💳'}</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>{tx.user_id}</div>
                  <div style={{ fontSize: 9, color: 'var(--text-muted)' }}>{tx.merchant_category.replace(/_/g, ' ')}</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: isFraud ? 'var(--red)' : 'var(--green)' }}>
                  ₹{tx.amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </div>
                <div style={{ fontSize: 9, color: 'var(--text-muted)' }}>
                  Confidence: {Math.round((tx.confidence || 0) * 100)}%
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 16, fontSize: 10, color: 'var(--text-secondary)' }}>
              <span>📍 {tx.merchant_location}</span>
              {tx.is_foreign_location && <span style={{ color: 'var(--amber)', fontWeight: 600 }}>🌍 FOREIGN</span>}
              <span>Account age: {tx.account_age_days}d</span>
              {tx.password_changed_recently && <span style={{ color: 'var(--red)' }}>⚠ Password changed</span>}
            </div>
          </div>

          {/* Algorithm Pipeline */}
          <div>
            <p style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 12 }}>
              4-Stage Detection Pipeline
            </p>

            <div style={{ position: 'relative' }}>
              {/* Vertical connector line */}
              <div style={{
                position: 'absolute', left: 20, top: 24, bottom: 24,
                width: 2, background: 'linear-gradient(to bottom, #3182ce, #d69e2e, #7c3aed, #059669)',
                opacity: 0.25,
              }} />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {STAGES.map((stage, i) => {
                  const status = stageStatus(stage);
                  const reason = stageReason(stage);
                  const flagged = status === 'flagged';

                  return (
                    <div key={i} style={{
                      background: flagged ? stage.bg : '#fafbfc',
                      border: `1px solid ${flagged ? stage.border : 'var(--border)'}`,
                      borderRadius: 8, padding: '12px 12px 12px 48px', position: 'relative',
                      transition: 'all 0.2s',
                    }}>
                      {/* Stage circle */}
                      <div style={{
                        position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                        width: 24, height: 24, borderRadius: '50%',
                        background: flagged ? stage.color : '#e2e8f0',
                        border: `2px solid ${flagged ? stage.color : '#cbd5e0'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: flagged ? '#fff' : '#a0aec0', fontSize: 10, fontWeight: 700,
                      }}>
                        {stage.num}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ color: flagged ? stage.color : 'var(--text-muted)' }}>{stage.icon}</span>
                          <span style={{ fontSize: 10, fontWeight: 700, color: flagged ? stage.color : 'var(--text-secondary)' }}>
                            {stage.name}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <code style={{ fontSize: 8, color: flagged ? stage.color : 'var(--text-muted)', background: flagged ? stage.bg : 'var(--bg-card)', border: `1px solid ${flagged ? stage.border : 'var(--border)'}`, padding: '1px 5px', borderRadius: 3 }}>
                            {stage.complexity}
                          </code>
                          <span style={{
                            fontSize: 9, fontWeight: 700, padding: '2px 8px', borderRadius: 4,
                            background: flagged ? stage.color : '#e2e8f0',
                            color: flagged ? '#fff' : '#718096',
                            letterSpacing: '0.06em',
                          }}>
                            {flagged ? 'FLAGGED' : 'CLEAR'}
                          </span>
                        </div>
                      </div>

                      <p style={{ fontSize: 9, color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: reason ? 6 : 0 }}>
                        {stage.description}
                      </p>

                      {flagged && reason && (
                        <div style={{
                          fontSize: 9, color: stage.color,
                          background: 'rgba(0,0,0,0.04)', borderRadius: 4, padding: '5px 8px',
                          borderLeft: `2px solid ${stage.color}`,
                          lineHeight: 1.5,
                        }}>
                          <ChevronRight size={9} style={{ display: 'inline', verticalAlign: 'middle' }} />
                          {' '}{reason.replace(/^DT: /, '').replace(/^Fraud pattern \[.*?\]: /, 'Pattern: ')}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Final verdict */}
          <div style={{
            background: isFraud ? 'var(--red-bg)' : 'var(--green-bg)',
            border: `2px solid ${isFraud ? 'var(--red-dim)' : 'var(--green-dim)'}`,
            borderRadius: 10, padding: '14px 16px', textAlign: 'center',
          }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: isFraud ? 'var(--red)' : 'var(--green)', letterSpacing: '0.1em', marginBottom: 4 }}>
              FINAL VERDICT: {isFraud ? '🚨 FRAUDULENT' : '✅ LEGITIMATE'}
            </div>
            <div style={{ fontSize: 9, color: 'var(--text-muted)' }}>
              {triggered.length} algorithm{triggered.length !== 1 ? 's' : ''} triggered
              {isFraud ? ` · Confidence: ${Math.round((tx.confidence || 0) * 100)}%` : ' · Transaction approved'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
