import React from 'react';

const ALGORITHMS = [
  { key: 'Velocity Detector',   label: 'Velocity\nDetector',   color: 'var(--amber)' },
  { key: 'Boyer-Moore',         label: 'Boyer-\nMoore',        color: 'var(--blue)' },
  { key: 'BM+Horspool',         label: 'BM +\nHorspool',       color: '#00a3c4' },
  { key: 'D&C Window Analysis', label: 'D&C\nWindows',         color: '#7c3aed' },
  { key: 'Decision Tree',       label: 'Decision\nTree',       color: 'var(--red)' },
];

export default function AlgorithmHeatmap({ algoStats }) {
  if (!algoStats) return null;
  const maxVal = Math.max(1, ...Object.values(algoStats));

  return (
    <div style={{ display: 'flex', gap: 8, height: 80, alignItems: 'flex-end' }}>
      {ALGORITHMS.map(({ key, label, color }) => {
        const val = algoStats[key] || 0;
        const pct = (val / maxVal) * 100;
        return (
          <div key={key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <span style={{ fontSize: 9, color: 'var(--text-secondary)' }}>{val}</span>
            <div style={{
              width: '100%',
              height: `${Math.max(4, pct)}%`,
              background: color,
              borderRadius: '3px 3px 0 0',
              opacity: 0.8,
              transition: 'height 0.5s ease',
              minHeight: 4,
            }} />
            <div style={{
              fontSize: 8, color: 'var(--text-muted)', textAlign: 'center',
              whiteSpace: 'pre-line', lineHeight: 1.3
            }}>
              {label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
