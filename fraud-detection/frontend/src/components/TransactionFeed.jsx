import React from 'react';
import TransactionCard from './TransactionCard';

export default function TransactionFeed({ transactions, onSelectTx }) {
  return (
    <div style={{
      height: '100%', overflowY: 'auto',
      display: 'flex', flexDirection: 'column', gap: 6, paddingRight: 4,
    }}>
      {transactions.map((tx, i) => (
        <TransactionCard key={tx.transaction_id} tx={tx} isNew={i === 0} onClick={onSelectTx} />
      ))}
      {transactions.length === 0 && (
        <div style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: 40, fontSize: 12 }}>
          Waiting for transaction stream...
        </div>
      )}
    </div>
  );
}
