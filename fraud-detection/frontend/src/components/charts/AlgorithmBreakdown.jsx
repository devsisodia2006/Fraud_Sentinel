import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#d69e2e', '#3182ce', '#00b5cc', '#805ad5', '#e53e3e'];
const KEYS = ['Velocity Detector', 'Boyer-Moore', 'BM+Horspool', 'D&C Window Analysis', 'Decision Tree'];

export default function AlgorithmBreakdown({ algoStats }) {
  if (!algoStats) return null;
  const data = KEYS.map((k, i) => ({ name: k.replace(' ', '\n'), value: algoStats[k] || 0, color: COLORS[i] }))
    .filter(d => d.value > 0);

  if (data.length === 0) return (
    <div style={{ color: 'var(--text-muted)', textAlign: 'center', fontSize: 11, paddingTop: 30 }}>
      Waiting for detections...
    </div>
  );

  return (
    <ResponsiveContainer width="100%" height={160}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={35} outerRadius={55}
          paddingAngle={3} dataKey="value">
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} stroke="transparent" />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ background: '#ffffff', border: '1px solid #cbd5e0', fontSize: 10, color: '#1a202c' }}
        />
        <Legend
          iconSize={8} wrapperStyle={{ fontSize: 9, color: '#4a5568' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
