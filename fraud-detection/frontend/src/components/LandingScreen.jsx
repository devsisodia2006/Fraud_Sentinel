import React, { useState } from 'react';
import { Shield, Cpu, GitBranch, Search, TreePine, ArrowRight, ChevronRight, BookOpen } from 'lucide-react';

const ALGORITHMS = [
  {
    icon: <GitBranch size={20} />,
    name: 'Merge Sort',
    subtitle: 'Velocity Attack Detection',
    complexity: 'O(n log n)',
    color: '#3182ce',
    bg: 'rgba(49,130,206,0.08)',
    border: 'rgba(49,130,206,0.25)',
    desc: 'Sorts transaction history by timestamp to detect burst micro-transaction patterns followed by high-value fraud.',
  },
  {
    icon: <Search size={20} />,
    name: 'Boyer-Moore',
    subtitle: 'Fraud Signature Matching',
    complexity: 'O(n/m) avg',
    color: '#d69e2e',
    bg: 'rgba(214,158,46,0.08)',
    border: 'rgba(214,158,46,0.25)',
    desc: 'Scans encoded transaction sequences for known fraud patterns using the bad-character heuristic.',
  },
  {
    icon: <Cpu size={20} />,
    name: 'Divide & Conquer',
    subtitle: 'Time-Window Anomaly Analysis',
    complexity: 'O(n log n)',
    color: '#7c3aed',
    bg: 'rgba(124,58,237,0.08)',
    border: 'rgba(124,58,237,0.25)',
    desc: 'Recursively divides the transaction stream into windows, analysing each for statistical anomalies bottom-up.',
  },
  {
    icon: <TreePine size={20} />,
    name: 'Decision Tree',
    subtitle: 'Binary Classification',
    complexity: 'O(depth)',
    color: '#059669',
    bg: 'rgba(5,150,105,0.08)',
    border: 'rgba(5,150,105,0.25)',
    desc: 'Rule-based classifier evaluating amount multiples, foreign location, high-risk categories, and account signals.',
  },
];

export default function LandingScreen({ onLaunch }) {
  const [hovered, setHovered] = useState(null);

  return (
    <div className="landing-bg" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Subtle grid overlay */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
        backgroundImage: `linear-gradient(rgba(49,130,206,0.04) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(49,130,206,0.04) 1px, transparent 1px)`,
        backgroundSize: '48px 48px',
      }} />

      <div style={{ position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column', padding: '40px 60px', gap: 48 }}>

        {/* ── Top bar ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 8,
              background: 'rgba(229,62,62,0.15)', border: '1px solid rgba(229,62,62,0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Shield size={18} color="#e53e3e" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, letterSpacing: '-0.02em', color: '#e8f4ff' }}>
              FRAUD SENTINEL
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, color: '#4a7aa0', letterSpacing: '0.1em' }}>
            <BookOpen size={12} />
            DESIGN AND ANALYSIS OF ALGORITHMS · 2025–2026
          </div>
        </div>

        {/* ── Hero ── */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 20, paddingTop: 20 }}>

          {/* Animated shield */}
          <div className="animate-float" style={{
            width: 100, height: 100, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(229,62,62,0.2) 0%, rgba(229,62,62,0.05) 70%)',
            border: '2px solid rgba(229,62,62,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 40px rgba(229,62,62,0.2)',
          }}>
            <Shield size={48} color="#e53e3e" />
          </div>

          <div>
            <h1 style={{
              fontFamily: 'var(--font-display)', fontWeight: 800,
              fontSize: 'clamp(32px, 5vw, 56px)', letterSpacing: '-0.03em',
              color: '#f0f8ff', lineHeight: 1.1,
            }}>
              Real-Time Banking
              <br />
              <span style={{ color: '#e53e3e' }}>Fraud Detection</span>
            </h1>
            <p style={{ fontSize: 13, color: '#7a9bb5', marginTop: 12, letterSpacing: '0.08em', lineHeight: 1.7 }}>
              A multi-algorithm ensemble pipeline processing live transaction streams<br />
              using Merge Sort · Boyer-Moore · Divide & Conquer · Decision Tree
            </p>
          </div>
        </div>

        {/* ── Algorithm Cards ── */}
        <div>
          <p style={{ textAlign: 'center', fontSize: 10, color: '#3a5570', letterSpacing: '0.14em', marginBottom: 20, textTransform: 'uppercase' }}>
            Core Algorithm Pipeline
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
            {ALGORITHMS.map((algo, i) => (
              <div
                key={i}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  background: hovered === i ? algo.bg : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${hovered === i ? algo.border : 'rgba(255,255,255,0.07)'}`,
                  borderRadius: 12, padding: '18px 16px',
                  cursor: 'default', transition: 'all 0.25s ease',
                  transform: hovered === i ? 'translateY(-4px)' : 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <div style={{ color: algo.color }}>{algo.icon}</div>
                  <code style={{ fontSize: 9, color: algo.color, background: algo.bg, border: `1px solid ${algo.border}`, padding: '2px 6px', borderRadius: 4 }}>
                    {algo.complexity}
                  </code>
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: '#d0e8ff', marginBottom: 4 }}>
                  {algo.name}
                </div>
                <div style={{ fontSize: 9, color: algo.color, letterSpacing: '0.08em', marginBottom: 8, textTransform: 'uppercase' }}>
                  {algo.subtitle}
                </div>
                <p style={{ fontSize: 10, color: '#4a6a85', lineHeight: 1.6 }}>{algo.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Launch Button ── */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, paddingBottom: 20 }}>
          
          {/* Feature Preview */}
          <div style={{
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 12, padding: '20px 28px', maxWidth: 600,
          }}>
            <p style={{ fontSize: 11, color: '#3a5570', letterSpacing: '0.14em', marginBottom: 12, textTransform: 'uppercase', margin: 0 }}>
              🎯 Interactive Features
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ fontSize: 10, color: '#5a8aaa', lineHeight: 1.7 }}>
                <div style={{ marginBottom: 10 }}>
                  <strong style={{ color: '#a0c4e0' }}>📚 Algorithm Explorer</strong><br/>
                  Learn complexity, pseudocode & use cases
                </div>
                <div>
                  <strong style={{ color: '#a0c4e0' }}>⚡ Algorithm Comparison</strong><br/>
                  Compare detection methods & performance
                </div>
              </div>
              <div style={{ fontSize: 10, color: '#5a8aaa', lineHeight: 1.7 }}>
                <div style={{ marginBottom: 10 }}>
                  <strong style={{ color: '#a0c4e0' }}>📊 Hidden Metrics</strong><br/>
                  Click SHOW METRICS to reveal statistics
                </div>
                <div>
                  <strong style={{ color: '#a0c4e0' }}>🔍 Transaction Drill-Down</strong><br/>
                  Click cards to inspect pipeline breakdown
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={onLaunch}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              background: 'linear-gradient(135deg, #1a56a0 0%, #2563eb 100%)',
              border: 'none', borderRadius: 12,
              padding: '16px 40px', cursor: 'pointer',
              fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 14,
              color: '#ffffff', letterSpacing: '0.08em',
              boxShadow: '0 0 30px rgba(49,130,206,0.4), 0 4px 20px rgba(0,0,0,0.3)',
              transition: 'all 0.2s ease',
            }}
            onMouseOver={e => { e.currentTarget.style.transform = 'scale(1.04)'; e.currentTarget.style.boxShadow = '0 0 50px rgba(49,130,206,0.7), 0 8px 30px rgba(0,0,0,0.4)'; }}
            onMouseOut={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 0 30px rgba(49,130,206,0.4), 0 4px 20px rgba(0,0,0,0.3)'; }}
          >
            INITIALIZE SYSTEM
            <ArrowRight size={18} />
          </button>
          <p style={{ fontSize: 10, color: '#2a4a60', letterSpacing: '0.08em' }}>
            Click to boot all algorithm modules and launch the detection system
          </p>
        </div>
      </div>
    </div>
  );
}
