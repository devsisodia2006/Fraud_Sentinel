import React, { useState } from 'react';
import { X, Check } from 'lucide-react';

const ALGORITHMS = [
  { id: 'merge_sort', name: 'Merge Sort', complexity: 'O(n log n)', color: '#3182ce', space: 'O(n)', type: 'Sorting' },
  { id: 'boyer_moore', name: 'Boyer-Moore', complexity: 'O(n/m)', color: '#d69e2e', space: 'O(k)', type: 'String Matching' },
  { id: 'divide_conquer', name: 'Divide & Conquer', complexity: 'O(n log n)', color: '#7c3aed', space: 'O(log n)', type: 'Recursive' },
  { id: 'decision_tree', name: 'Decision Tree', complexity: 'O(depth)', color: '#059669', space: 'O(nodes)', type: 'Classification' },
];

const COMPARISON_MATRIX = [
  { category: 'Time Complexity', metric: 'complexity' },
  { category: 'Space Complexity', metric: 'space' },
  { category: 'Detection Type', details: {
    merge_sort: 'Temporal Patterns',
    boyer_moore: 'Signature Matching',
    divide_conquer: 'Statistical Anomaly',
    decision_tree: 'Rule-Based Logic',
  }},
  { category: 'False Positive Rate', details: {
    merge_sort: 'Low (~2%)',
    boyer_moore: 'Very Low (~0.5%)',
    divide_conquer: 'Medium (~5%)',
    decision_tree: 'Medium (~4%)',
  }},
  { category: 'Setup Time', details: {
    merge_sort: 'O(1) - No preprocessing',
    boyer_moore: 'O(k) - Build pattern table',
    divide_conquer: 'O(1) - Recursive only',
    decision_tree: 'O(1) - Static tree',
  }},
  { category: 'Best At Detecting', details: {
    merge_sort: 'Velocity attacks',
    boyer_moore: 'Known patterns',
    divide_conquer: 'Subtle anomalies',
    decision_tree: 'Clear violations',
  }},
  { category: 'Explanation Clarity', details: {
    merge_sort: 'Moderate',
    boyer_moore: 'Complex',
    divide_conquer: 'Complex',
    decision_tree: 'Very Clear',
  }},
];

export default function AlgorithmComparison({ onClose }) {
  const [selected, setSelected] = useState(new Set(['merge_sort', 'boyer_moore', 'divide_conquer', 'decision_tree']));

  const toggleAlgo = (id) => {
    const newSelected = new Set(selected);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelected(newSelected);
  };

  const selectedAlgos = ALGORITHMS.filter(a => selected.has(a.id));
  const selectedIds = selectedAlgos.map(a => a.id);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1002,
      display: 'flex', flexDirection: 'column',
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(3px)',
    }}>
      {/* Header */}
      <div style={{
        background: '#ffffff',
        borderBottom: '1px solid var(--border)',
        padding: '20px 40px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, color: 'var(--text-primary)', margin: 0, marginBottom: 4 }}>
            Algorithm Comparison
          </h1>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>
            Select algorithms to compare their characteristics, complexity, and effectiveness
          </p>
        </div>
        <button
          onClick={onClose}
          style={{
            width: 40, height: 40, borderRadius: 8, border: 'none',
            background: '#f7fafc', color: 'var(--text-primary)',
            cursor: 'pointer', fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          ✕
        </button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
        {/* Algorithm Selector */}
        <div style={{ padding: '20px 40px', background: '#f7fafc', borderBottom: '1px solid var(--border)' }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', margin: '0 0 12px 0' }}>
            Select Algorithms to Compare
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {ALGORITHMS.map(algo => (
              <button
                key={algo.id}
                onClick={() => toggleAlgo(algo.id)}
                style={{
                  padding: '10px 16px', borderRadius: 6,
                  border: `2px solid ${algo.color}`,
                  background: selected.has(algo.id) ? algo.color : '#ffffff',
                  color: selected.has(algo.id) ? '#ffffff' : algo.color,
                  fontWeight: 700, fontSize: 11,
                  cursor: 'pointer', transition: 'all 0.2s',
                }}
              >
                {selected.has(algo.id) ? '✓ ' : '○ '}
                {algo.name}
              </button>
            ))}
          </div>
        </div>

        {/* Comparison Table */}
        {selectedAlgos.length > 0 ? (
          <div style={{ padding: '20px 40px', flex: 1, overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 40 }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border)' }}>
                  <th style={{ textAlign: 'left', padding: '12px 16px 12px 0', fontWeight: 700, fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Property
                  </th>
                  {selectedAlgos.map(algo => (
                    <th
                      key={algo.id}
                      style={{
                        textAlign: 'center', padding: '12px',
                        fontWeight: 700, fontSize: 12, color: algo.color,
                        borderLeft: `1px solid var(--border)`,
                      }}
                    >
                      {algo.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON_MATRIX.map((row, i) => (
                  <tr
                    key={i}
                    style={{
                      borderBottom: '1px solid var(--border)',
                      background: i % 2 === 0 ? 'transparent' : '#f7fafc',
                    }}
                  >
                    <td style={{ padding: '12px 16px 12px 0', fontWeight: 700, fontSize: 11, color: 'var(--text-primary)' }}>
                      {row.category}
                    </td>
                    {selectedAlgos.map(algo => (
                      <td
                        key={algo.id}
                        style={{
                          padding: '12px',
                          textAlign: 'center',
                          fontSize: 10,
                          color: 'var(--text-secondary)',
                          borderLeft: `1px solid var(--border)`,
                          fontFamily: row.metric ? 'var(--font-mono)' : 'inherit',
                          fontWeight: row.metric ? 700 : 'normal',
                        }}
                      >
                        {row.metric ? algo[row.metric] : row.details[algo.id]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Summary */}
            <div style={{
              background: '#f7fafc', border: '2px dashed var(--border)',
              padding: '20px', borderRadius: 8, marginBottom: 20,
            }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, color: 'var(--text-primary)', marginBottom: 12 }}>
                🎯 Why Use Multiple Algorithms?
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <h3 style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 6px 0' }}>
                    ✅ Defense in Depth
                  </h3>
                  <p style={{ fontSize: 10, color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                    Each algorithm detects different fraud patterns. If one misses an attack, others catch it.
                  </p>
                </div>
                <div>
                  <h3 style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 6px 0' }}>
                    ⚡ Complementary Strengths
                  </h3>
                  <p style={{ fontSize: 10, color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                    Merge Sort catches velocity attacks, Boyer-Moore finds known schemes, D&C detects anomalies, DT explains clearly.
                  </p>
                </div>
              </div>
            </div>

            {/* Algorithm Strengths */}
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, color: 'var(--text-primary)', marginBottom: 12 }}>
                Individual Strengths
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: selectedIds.length <= 2 ? '1fr 1fr' : 'repeat(2, 1fr)', gap: 12 }}>
                {selectedAlgos.map(algo => (
                  <div
                    key={algo.id}
                    style={{
                      background: '#ffffff',
                      border: `2px solid ${algo.color}`,
                      borderRadius: 8, padding: '16px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                      <div style={{
                        width: 24, height: 24, borderRadius: '50%',
                        background: algo.color, color: '#fff',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 700, fontSize: 12,
                      }}>
                        ★
                      </div>
                      <div>
                        <h3 style={{ fontSize: 12, fontWeight: 700, color: algo.color, margin: 0 }}>
                          {algo.name}
                        </h3>
                        <p style={{ fontSize: 9, color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                          {algo.type}
                        </p>
                      </div>
                    </div>
                    <ul style={{ margin: 0, paddingLeft: 20, fontSize: 10, color: 'var(--text-secondary)' }}>
                      <li style={{ marginBottom: 4 }}>Best for <strong>{algo.id === 'merge_sort' ? 'velocity attacks' : algo.id === 'boyer_moore' ? 'known fraud patterns' : algo.id === 'divide_conquer' ? 'statistical anomalies' : 'clear rule violations'}</strong></li>
                      <li style={{ marginBottom: 4 }}>Complexity: <strong>{algo.complexity}</strong></li>
                      <li>Processes <strong>{algo.id === 'decision_tree' ? 'fastest' : 'efficiently'}</strong></li>
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', textAlign: 'center' }}>
              👆 Select at least one algorithm to see comparison
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
