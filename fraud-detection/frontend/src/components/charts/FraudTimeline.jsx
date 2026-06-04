import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function FraudTimeline({ transactions }) {
  // Build rolling 30-point window of fraud count per batch
  const buckets = [];
  const step = Math.max(1, Math.floor(transactions.length / 30));

  for (let i = 0; i < transactions.length; i += step) {
    const slice = transactions.slice(i, i + step);
    const fraudCount = slice.filter(t => t.label === 'FRAUDULENT').length;
    buckets.push({ t: buckets.length, fraud: fraudCount, legit: slice.length - fraudCount });
  }

  return (
    <ResponsiveContainer width="100%" height={120}>
      <AreaChart data={buckets.slice(-20)} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
        <defs>
          <linearGradient id="gFraud" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#e53e3e" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#e53e3e" stopOpacity={0}   />
          </linearGradient>
          <linearGradient id="gLegit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#059669" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#059669" stopOpacity={0}   />
          </linearGradient>
        </defs>
        <XAxis dataKey="t" hide />
        <YAxis tick={{ fontSize: 9, fill: '#718096' }} />
        <Tooltip
          contentStyle={{ background: '#ffffff', border: '1px solid #cbd5e0', fontSize: 10, color: '#1a202c' }}
          labelStyle={{ color: '#4a5568' }}
        />
        <Area type="monotone" dataKey="legit" stroke="#059669" fill="url(#gLegit)" strokeWidth={1.5} />
        <Area type="monotone" dataKey="fraud" stroke="#e53e3e" fill="url(#gFraud)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
