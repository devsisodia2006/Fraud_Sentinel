import React, { useState } from 'react';
import { X, ChevronDown, ChevronUp, GitBranch, Search, Cpu, TreePine } from 'lucide-react';

const ALGORITHMS = [
  {
    id: 'merge_sort',
    name: 'Merge Sort',
    subtitle: 'Velocity Attack Detection',
    icon: <GitBranch size={24} />,
    color: '#3182ce',
    bg: 'rgba(49,130,206,0.08)',
    complexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    description: 'Sorts transaction history by timestamp to detect burst micro-transaction patterns followed by high-value fraud.',
    keyPoints: [
      'Divides transaction list recursively into halves until base case of 1 element',
      'Merges sorted sublists using two-pointer technique, comparing timestamps',
      'Detects 3+ transactions within 60-second window (velocity spike)',
      'Linear merge ensures overall O(n log n) time complexity'
    ],
    pseudocode: `
function detectVelocity(transactions):
  sortedTx = mergeSort(transactions, by: timestamp)
  for each window in 60-second windows:
    if count(transactions) >= 3:
      return FRAUD_DETECTED
`,
    useCase: 'Prevents rapid-fire micro-transactions before large fraud attempt',
    realWorldExample: 'Attacker makes $50, $75, $100 micro-txns within seconds, then $10,000 fraud'
  },
  {
    id: 'boyer_moore',
    name: 'Boyer-Moore String Matching',
    subtitle: 'Fraud Signature Detection',
    icon: <Search size={24} />,
    color: '#d69e2e',
    bg: 'rgba(214,158,46,0.08)',
    complexity: 'O(n/m) average',
    spaceComplexity: 'O(k)',
    description: 'Encodes transaction sequences as symbol strings and searches for known fraud patterns using the bad-character heuristic.',
    keyPoints: [
      'Converts transaction attributes to symbols (A=amount, F=foreign, L=luxury, etc.)',
      'Uses bad-character rule: skip ahead when mismatch found',
      'Maintains preprocessed bad-character table for O(1) lookups',
      'Average case O(n/m) much better than naive O(n*m) search',
      'Searches 6 known fraud patterns simultaneously'
    ],
    pseudocode: `
function detectFraudPattern(txSequence):
  encodePattern(txSequence) → encoded_string
  badCharTable = preprocess(fraudPatterns)
  for each pattern in fraudPatterns:
    if match found using badCharTable:
      return FRAUD_DETECTED
  return LEGITIMATE
`,
    useCase: 'Finds known fraud attack sequences in transaction chains',
    realWorldExample: 'Detects pattern: "ATM → Luxury → Foreign → ATM" which matches known fraud schemes'
  },
  {
    id: 'divide_conquer',
    name: 'Divide & Conquer',
    subtitle: 'Window Anomaly Analysis',
    icon: <Cpu size={24} />,
    color: '#7c3aed',
    bg: 'rgba(124,58,237,0.08)',
    complexity: 'O(n log n)',
    spaceComplexity: 'O(log n)',
    description: 'Recursively divides transaction windows into sub-windows, analyzing variance and foreign spending ratio.',
    keyPoints: [
      'Takes recent 20 transactions and recursively splits into halves',
      'Base case: calculate variance and foreign_ratio for single transaction',
      'Combines results from left and right subtrees bottom-up',
      'Compares actual distribution with expected baseline',
      'Detects statistical anomalies in spending patterns'
    ],
    pseudocode: `
function analyzeWindow(txWindow, left, right):
  if left == right:
    return calculateMetrics(txWindow[left])
  
  mid = (left + right) / 2
  leftResult = analyzeWindow(txWindow, left, mid)
  rightResult = analyzeWindow(txWindow, mid+1, right)
  
  combined = merge(leftResult, rightResult)
  if isAnomaly(combined):
    return FRAUD_DETECTED
  return combined
`,
    useCase: 'Detects subtle anomalies that single transactions might miss',
    realWorldExample: '20 transactions: 19 small local → 1 large foreign (variance spike = fraud)'
  },
  {
    id: 'decision_tree',
    name: 'Decision Tree',
    subtitle: 'Binary Classification',
    icon: <TreePine size={24} />,
    color: '#059669',
    bg: 'rgba(5,150,105,0.08)',
    complexity: 'O(depth)',
    spaceComplexity: 'O(nodes)',
    description: 'Rule-based binary classifier evaluating amount multiples, foreign location, category, and account age.',
    keyPoints: [
      'Each node tests a single feature: amount > 30-day avg?',
      'Left child = NO, Right child = YES (binary tree)',
      'Leaf nodes return LEGITIMATE or FRAUDULENT',
      'Lookup time O(depth) — typically 3-5 levels',
      'Rules reflect business logic: sudden large amounts = fraud'
    ],
    pseudocode: `
function classifyTransaction(tx):
  if tx.amount > tx.user_30day_avg * 5:
    if tx.is_foreign_location:
      if tx.account_age < 30 days:
        return FRAUDULENT  // New account, foreign, huge amount
      return FRAUDULENT    // Sudden large foreign tx
    if category in [CRYPTO, ATM]:
      return FRAUDULENT    // High-risk category spike
  
  if tx.amount > tx.user_30day_avg * 2.5:
    if tx.password_changed_recently:
      return FRAUDULENT    // Recent password change + big tx
  
  return LEGITIMATE
`,
    useCase: 'First-line defense with clear, explainable rules',
    realWorldExample: 'Flags: $5000 when avg is $500, merchant in Dubai, account opened yesterday'
  }
];

export default function AlgorithmExplorer({ onClose }) {
  const [selectedAlgo, setSelectedAlgo] = useState(null);
  const [expandedPoints, setExpandedPoints] = useState({});

  const togglePoint = (id) => {
    setExpandedPoints(p => ({ ...p, [id]: !p[id] }));
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1001,
      display: 'flex', alignItems: 'stretch', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(3px)',
    }}>
      {/* Sidebar */}
      <div style={{
        width: 320, background: '#ffffff',
        display: 'flex', flexDirection: 'column',
        overflowY: 'auto',
      }}>
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--text-primary)', marginBottom: 8 }}>
            Algorithm Explorer
          </h2>
          <p style={{ fontSize: 10, color: 'var(--text-muted)' }}>
            Click any algorithm to learn about its design, complexity, and real-world application.
          </p>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '12px' }}>
          {ALGORITHMS.map(algo => (
            <button
              key={algo.id}
              onClick={() => setSelectedAlgo(algo)}
              style={{
                width: '100%', textAlign: 'left', marginBottom: 8,
                padding: '12px', borderRadius: 8, border: 'none',
                background: selectedAlgo?.id === algo.id ? algo.bg : '#f7fafc',
                borderLeft: `3px solid ${algo.color}`,
                color: 'var(--text-primary)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => e.target.style.background = algo.bg}
              onMouseLeave={e => e.target.style.background = selectedAlgo?.id === algo.id ? algo.bg : '#f7fafc'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <div style={{ color: algo.color }}>{algo.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 11 }}>{algo.name}</div>
                  <div style={{ fontSize: 9, color: 'var(--text-muted)' }}>{algo.subtitle}</div>
                </div>
              </div>
              <div style={{ fontSize: 8, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                {algo.complexity}
              </div>
            </button>
          ))}
        </div>

        <div style={{
          padding: '12px', borderTop: '1px solid var(--border)',
          background: '#f7fafc', textAlign: 'center',
        }}>
          <button
            onClick={onClose}
            style={{
              padding: '8px 16px', borderRadius: 6, border: 'none',
              background: '#e8eef7', color: '#3182ce',
              fontSize: 10, fontWeight: 700, cursor: 'pointer',
            }}
          >
            ✕ Close Explorer
          </button>
        </div>
      </div>

      {/* Main Panel */}
      <div style={{ flex: 1, padding: '40px', overflowY: 'auto', background: '#ffffff' }}>
        {selectedAlgo ? (
          <div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, marginBottom: 30 }}>
              <div style={{
                width: 100, height: 100, borderRadius: 12,
                background: selectedAlgo.bg, border: `2px solid ${selectedAlgo.color}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: selectedAlgo.color, flexShrink: 0,
              }}>
                {selectedAlgo.icon}
              </div>
              <div>
                <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, color: 'var(--text-primary)', marginBottom: 4 }}>
                  {selectedAlgo.name}
                </h1>
                <p style={{ fontSize: 14, color: selectedAlgo.color, fontWeight: 700, marginBottom: 8 }}>
                  {selectedAlgo.subtitle}
                </p>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: 500 }}>
                  {selectedAlgo.description}
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 30 }}>
              <div style={{ background: '#f7fafc', padding: '12px', borderRadius: 8, border: `1px solid ${selectedAlgo.color}` }}>
                <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: 6 }}>
                  Time Complexity
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16, color: selectedAlgo.color, fontWeight: 800 }}>
                  {selectedAlgo.complexity}
                </div>
              </div>
              <div style={{ background: '#f7fafc', padding: '12px', borderRadius: 8, border: `1px solid ${selectedAlgo.color}` }}>
                <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: 6 }}>
                  Space Complexity
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16, color: selectedAlgo.color, fontWeight: 800 }}>
                  {selectedAlgo.spaceComplexity}
                </div>
              </div>
              <div style={{ background: '#f7fafc', padding: '12px', borderRadius: 8, border: `1px solid ${selectedAlgo.color}` }}>
                <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: 6 }}>
                  Use Case
                </div>
                <div style={{ fontSize: 12, color: selectedAlgo.color, fontWeight: 700 }}>
                  Pattern Detection
                </div>
              </div>
            </div>

            {/* Key Points */}
            <div style={{ marginBottom: 30 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--text-primary)', marginBottom: 12 }}>
                Key Characteristics
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {selectedAlgo.keyPoints.map((point, i) => {
                  const id = `${selectedAlgo.id}-${i}`;
                  return (
                    <div key={i} style={{
                      background: '#f7fafc', border: '1px solid var(--border)',
                      borderRadius: 8, padding: '12px',
                    }}>
                      <div
                        onClick={() => togglePoint(id)}
                        style={{
                          display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer',
                        }}
                      >
                        <span style={{
                          width: 20, height: 20, flexShrink: 0,
                          background: selectedAlgo.color, color: '#fff', borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 12, fontWeight: 700,
                        }}>
                          {i + 1}
                        </span>
                        <p style={{ flex: 1, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                          {point}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pseudocode */}
            <div style={{ marginBottom: 30 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--text-primary)', marginBottom: 12 }}>
                Algorithm Implementation
              </h2>
              <pre style={{
                background: '#1a202c', color: '#68d391', padding: '16px', borderRadius: 8,
                fontFamily: 'var(--font-mono)', fontSize: 11, lineHeight: 1.6, overflow: 'auto',
                border: `1px solid ${selectedAlgo.color}`,
              }}>
                {selectedAlgo.pseudocode.trim()}
              </pre>
            </div>

            {/* Real World Example */}
            <div style={{
              background: selectedAlgo.bg, border: `2px solid ${selectedAlgo.color}`,
              padding: '16px', borderRadius: 8,
            }}>
              <h3 style={{ color: selectedAlgo.color, fontWeight: 700, fontSize: 12, marginBottom: 8, textTransform: 'uppercase' }}>
                🎯 Real-World Example
              </h3>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                {selectedAlgo.realWorldExample}
              </p>
            </div>

            <div style={{
              fontSize: 10, color: 'var(--text-muted)', marginTop: 20, paddingTop: 20,
              borderTop: '1px solid var(--border)',
            }}>
              💡 <strong>Tip:</strong> In the fraud detection pipeline, all 4 algorithms run independently. A transaction is flagged as FRAUDULENT if ANY algorithm detects it.
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', paddingTop: 80 }}>
            <p style={{ fontSize: 14 }}>👈 Select an algorithm from the left to explore</p>
          </div>
        )}
      </div>
    </div>
  );
}
