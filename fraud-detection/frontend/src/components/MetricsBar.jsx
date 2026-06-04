import React from 'react';
import { Shield, AlertTriangle, Zap, TrendingUp, DollarSign } from 'lucide-react';

const Metric = ({ icon: Icon, label, value, color, sub }) => (
  <div style={{
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    padding: '14px 18px',
    flex: 1,
    minWidth: 140,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    transition: 'border-color 0.2s',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <Icon size={14} color={color} />
      <span style={{ fontSize: 10, color: 'var(--text-secondary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
        {label}
      </span>
    </div>
    <div style={{ fontSize: 22, fontFamily: 'var(--font-display)', fontWeight: 700, color }}>
      {value}
    </div>
    {sub && <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{sub}</div>}
  </div>
);

export default function MetricsBar({ stats }) {
  if (!stats) return null;
  const saved = stats.amount_saved >= 100000
    ? `₹${(stats.amount_saved / 100000).toFixed(1)}L`
    : `₹${Math.round(stats.amount_saved).toLocaleString()}`;

  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      <Metric icon={Shield}        label="Total Processed" value={stats.total_processed.toLocaleString()} color="var(--blue)"    sub="transactions" />
      <Metric icon={AlertTriangle} label="Fraud Detected"   value={stats.total_fraud.toLocaleString()}    color="var(--red)"     sub={`${stats.fraud_rate}% fraud rate`} />
      <Metric icon={TrendingUp}    label="Accuracy"         value={`${stats.accuracy}%`}                  color="var(--green)"   sub="detection rate" />
      <Metric icon={Zap}           label="Throughput"       value={`${stats.tps}`}                        color="var(--amber)"   sub="tx / second" />
      <Metric icon={DollarSign}    label="Amount Saved"     value={saved}                                 color="var(--green)"   sub="flagged value" />
    </div>
  );
}
