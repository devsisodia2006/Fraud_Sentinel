import React, { useState, useEffect } from 'react';
import { GitBranch, Search, Cpu, TreePine, Zap, CheckCircle, Shield, ChevronDown, ChevronUp } from 'lucide-react';

const MODULES = [
  { icon: <GitBranch size={16} />, name: 'Merge Sort Engine', role: 'Velocity Attack Detector', color: '#3182ce', delay: 0, complexity: 'O(n log n)', detail: 'Detects rapid-fire micro-transactions within 60-second windows' },
  { icon: <Search size={16} />, name: 'Boyer-Moore Matcher', role: 'Primary Signature Scanner', color: '#d69e2e', delay: 700, complexity: 'O(n/m) avg', detail: 'Searches for 6 known fraud patterns using bad-character heuristic' },
  { icon: <Zap size={16} />, name: 'Horspool Confirmer', role: 'Secondary Pattern Validator', color: '#00a3c4', delay: 1400, complexity: 'O(n/m) avg', detail: 'Validates patterns with shift-table optimization' },
  { icon: <Cpu size={16} />, name: 'D&C Analyser', role: 'Time-Window Anomaly Engine', color: '#7c3aed', delay: 2100, complexity: 'O(n log n)', detail: 'Recursively analyzes statistical anomalies in 20-tx windows' },
  { icon: <TreePine size={16} />, name: 'Decision Tree', role: 'Binary Classification System', color: '#059669', delay: 2800, complexity: 'O(depth)', detail: 'Evaluates 5 decision nodes for rule-based fraud classification' },
];

const LOG_LINES = [
  { t: 200,  text: '> Booting FRAUD SENTINEL v1.0.0...' },
  { t: 500,  text: '> Loading transaction schema... OK' },
  { t: 900,  text: '> Initialising user state pool [50 users]... OK' },
  { t: 1300, text: '> Compiling fraud signature database [6 patterns]...' },
  { t: 1700, text: '> Building bad-character table (Boyer-Moore)... OK' },
  { t: 2100, text: '> Shift table computed (Horspool)... OK' },
  { t: 2500, text: '> Divide & Conquer max depth = 4... OK' },
  { t: 2900, text: '> Decision Tree thresholds loaded... OK' },
  { t: 3400, text: '> WebSocket endpoint /ws/transactions ready' },
  { t: 3700, text: '> All systems ONLINE ✓' },
];

export default function InitSequence({ onComplete }) {
  const [moduleStates, setModuleStates] = useState(MODULES.map(() => 'idle')); // idle | loading | done
  const [logs, setLogs] = useState([]);
  const [allDone, setAllDone] = useState(false);
  const [expandedModule, setExpandedModule] = useState(null);

  useEffect(() => {
    // Animate modules
    MODULES.forEach((mod, i) => {
      setTimeout(() => {
        setModuleStates(prev => { const n = [...prev]; n[i] = 'loading'; return n; });
        setTimeout(() => {
          setModuleStates(prev => { const n = [...prev]; n[i] = 'done'; return n; });
        }, 580);
      }, mod.delay);
    });

    // Animate log lines
    LOG_LINES.forEach(({ t, text }) => {
      setTimeout(() => setLogs(prev => [...prev, text]), t);
    });

    // All done
    setTimeout(() => setAllDone(true), 3800);
  }, []);

  return (
    <div style={{
      background: '#060d1a', minHeight: '100vh',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'var(--font-mono)',
      backgroundImage: `linear-gradient(rgba(49,130,206,0.04) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(49,130,206,0.04) 1px, transparent 1px)`,
      backgroundSize: '48px 48px',
    }}>
      <div style={{ width: '100%', maxWidth: 800, padding: '0 24px' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 10,
            background: 'rgba(229,62,62,0.1)', border: '1px solid rgba(229,62,62,0.3)',
            borderRadius: 10, padding: '10px 20px', marginBottom: 20,
          }}>
            <Shield size={20} color="#e53e3e" />
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: '#f0f8ff', letterSpacing: '-0.01em' }}>
              FRAUD SENTINEL
            </span>
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22, color: '#a0c4e0', letterSpacing: '-0.01em' }}>
            Initializing System Modules
          </h2>
          <p style={{ fontSize: 10, color: '#2a4a60', letterSpacing: '0.1em', marginTop: 8 }}>
            Click any module to learn more while initializing →
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

          {/* Modules */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p style={{ fontSize: 9, color: '#2a4a60', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 4 }}>
              Algorithm Modules
            </p>
            {MODULES.map((mod, i) => {
              const state = moduleStates[i];
              const isExpanded = expandedModule === i;
              return (
                <div key={i}>
                  <button
                    onClick={() => setExpandedModule(isExpanded ? null : i)}
                    style={{
                      width: '100%', textAlign: 'left',
                      background: state === 'done' ? `${mod.color}12` : 'rgba(255,255,255,0.03)',
                      border: `1px solid ${state === 'done' ? mod.color + '40' : 'rgba(255,255,255,0.07)'}`,
                      borderRadius: 8, padding: '12px 14px',
                      cursor: 'pointer',
                      transition: 'all 0.4s ease',
                      opacity: state === 'idle' ? 0.35 : 1,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ color: state === 'done' ? mod.color : '#3a5570' }}>{mod.icon}</span>
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 600, color: state === 'done' ? '#c0dcf0' : '#4a6a85' }}>
                            {mod.name}
                          </div>
                          <div style={{ fontSize: 9, color: state === 'done' ? mod.color : '#2a4060', letterSpacing: '0.06em' }}>
                            {mod.role}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {state === 'done' && <CheckCircle size={14} color={mod.color} />}
                        {state === 'loading' && (
                          <div style={{ fontSize: 9, color: '#4a7aa0', letterSpacing: '0.08em' }}>LOADING...</div>
                        )}
                        {state === 'done' && (
                          <span style={{ color: mod.color, fontSize: 11 }}>
                            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          </span>
                        )}
                      </div>
                    </div>
                    {state === 'loading' && (
                      <div style={{ height: 3, background: 'rgba(255,255,255,0.08)', borderRadius: 2, overflow: 'hidden', marginTop: 8 }}>
                        <div style={{
                          height: '100%', background: mod.color, borderRadius: 2,
                          animation: 'progress-fill 0.55s ease forwards',
                        }} />
                      </div>
                    )}
                  </button>
                  
                  {/* Expandable details */}
                  {isExpanded && state === 'done' && (
                    <div className="animate-fade-in" style={{
                      background: 'rgba(255,255,255,0.02)', border: `1px dashed ${mod.color}40`,
                      borderRadius: 6, padding: '10px 12px', marginTop: 4, fontSize: 9, color: '#4a7aa0', lineHeight: 1.6,
                    }}>
                      <div style={{ marginBottom: 6 }}>
                        <strong style={{ color: mod.color }}>Complexity:</strong> {mod.complexity}
                      </div>
                      <div>{mod.detail}</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Terminal log */}
          <div style={{
            background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 8, padding: '14px', display: 'flex', flexDirection: 'column',
          }}>
            <div style={{ fontSize: 9, color: '#2a4a60', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 10 }}>
              System Log
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5, minHeight: 200 }}>
              {logs.map((line, i) => (
                <div key={i} className="animate-fade-in" style={{
                  fontSize: 10, color: line.includes('ONLINE') ? '#059669' : '#4a7aa0',
                  fontWeight: line.includes('ONLINE') ? 700 : 400,
                  lineHeight: 1.5,
                }}>
                  {line}
                </div>
              ))}
              {logs.length > 0 && !allDone && (
                <span style={{ fontSize: 10, color: '#4a7aa0', animation: 'blink 1s infinite' }}>█</span>
              )}
            </div>
          </div>
        </div>

        {/* Launch button — appears when all done */}
        <div style={{
          marginTop: 36, textAlign: 'center',
          opacity: allDone ? 1 : 0, transition: 'opacity 0.8s ease',
          pointerEvents: allDone ? 'all' : 'none',
        }}>
          <div style={{ fontSize: 11, color: '#059669', letterSpacing: '0.1em', marginBottom: 16, fontWeight: 600 }}>
            ✓ ALL SYSTEMS ONLINE — READY TO MONITOR
          </div>
          <button
            onClick={onComplete}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 10,
              background: 'linear-gradient(135deg, #047857 0%, #059669 100%)',
              border: 'none', borderRadius: 10,
              padding: '14px 36px', cursor: 'pointer',
              fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 13,
              color: '#ffffff', letterSpacing: '0.08em',
              boxShadow: '0 0 30px rgba(5,150,105,0.5)',
              transition: 'all 0.2s ease',
            }}
            onMouseOver={e => { e.currentTarget.style.transform = 'scale(1.05)'; }}
            onMouseOut={e => { e.currentTarget.style.transform = 'scale(1)'; }}
          >
            LAUNCH DASHBOARD →
          </button>
        </div>
      </div>
    </div>
  );
}
