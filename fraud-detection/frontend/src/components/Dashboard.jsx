import React, { useState } from 'react';
import {
  Shield, Wifi, WifiOff, Pause, Play, RotateCcw,
  PlayCircle, StopCircle, Send, Sliders, Info, ChevronDown, ChevronRight,
  GitBranch, Search, Cpu, TreePine, Eye, EyeOff, Zap, Microscope
} from 'lucide-react';
import MetricsBar from './MetricsBar';
import TransactionFeed from './TransactionFeed';
import AlertPanel from './AlertPanel';
import AlgorithmHeatmap from './AlgorithmHeatmap';
import FraudTimeline from './charts/FraudTimeline';
import AlgorithmBreakdown from './charts/AlgorithmBreakdown';
import TransactionInspector from './TransactionInspector';
import useWebSocket from '../hooks/useWebSocket';
import AlgorithmExplorer from './AlgorithmExplorer';
import AlgorithmComparison from './AlgorithmComparison';

const MERCHANT_CATEGORIES = [
  'GROCERY','ELECTRONICS','LUXURY','CRYPTO_EXCHANGE',
  'ATM_WITHDRAWAL','FUEL','RESTAURANT','ONLINE_RETAIL','TRAVEL','PHARMACY'
];
const CITIES = ['Mumbai','Delhi','Bengaluru','Chennai','Hyderabad','Kolkata','Pune','Dubai','Singapore','London'];

export default function Dashboard() {
  const { transactions, alerts, stats, connected, streaming, paused, start, stop, togglePause, reset } = useWebSocket();
  const [selectedTx, setSelectedTx] = useState(null);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customResult, setCustomResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showMetrics, setShowMetrics] = useState(false);
  const [showAlgoExplorer, setShowAlgoExplorer] = useState(false);
  const [showAlgoComparison, setShowAlgoComparison] = useState(false);
  const [expandedCharts, setExpandedCharts] = useState({});
  const [customForm, setCustomForm] = useState({
    amount: 5000,
    merchant_category: 'LUXURY',
    merchant_location: 'Dubai',
    user_home_city: 'Mumbai',
    is_foreign_location: true,
    account_age_days: 12,
    password_changed_recently: true,
    user_30day_avg: 1500,
  });

  const toggleChart = (id) => {
    setExpandedCharts(p => ({ ...p, [id]: !p[id] }));
  };

  async function handleCustomSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setCustomResult(null);
    try {
      const res = await fetch('http://localhost:8000/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transaction_id: 'MANUAL-' + Date.now().toString().slice(-6),
          user_id: 'USR_DEMO',
          timestamp: Date.now() / 1000,
          ...customForm,
          amount: parseFloat(customForm.amount),
          account_age_days: parseInt(customForm.account_age_days),
          user_30day_avg: parseFloat(customForm.user_30day_avg),
        }),
      });
      const data = await res.json();
      setCustomResult(data);
    } catch (err) {
      setCustomResult({ error: 'Backend not reachable. Make sure uvicorn is running.' });
    }
    setSubmitting(false);
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>

      {/* ── Sticky Header ── */}
      <div style={{
        background: '#ffffff', borderBottom: '1px solid var(--border)',
        padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        boxShadow: '0 1px 6px rgba(0,0,0,0.06)', position: 'sticky', top: 0, zIndex: 20,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 8,
            background: 'rgba(229,62,62,0.08)', border: '1px solid rgba(229,62,62,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Shield size={18} color="var(--red)" />
          </div>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 17, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
              FRAUD SENTINEL
            </h1>
            <p style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              Real-Time Banking Transaction Monitor · DAA 2025–2026
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: connected ? 'var(--green)' : 'var(--text-muted)' }}>
            {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
            {connected ? 'LIVE' : 'OFFLINE'}
          </div>

          <button onClick={() => setShowAlgoExplorer(true)} style={btnStyle('#3182ce', '#e0f2fe')} title="Learn about algorithms">
            <Microscope size={13} /> ALGORITHMS
          </button>
          <button onClick={() => setShowAlgoComparison(true)} style={btnStyle('#7c3aed', '#f5f3ff')} title="Compare algorithm performance">
            <Zap size={13} /> COMPARE
          </button>
          <button onClick={() => setShowMetrics(!showMetrics)} style={btnStyle('#059669', showMetrics ? '#ecfdf5' : '#fafafa')}>
            {showMetrics ? <EyeOff size={12} /> : <Eye size={12} />}
            {showMetrics ? 'HIDE' : 'SHOW'} METRICS
          </button>

          {!streaming ? (
            <button onClick={start} style={btnStyle('#059669', '#ecfdf5')}>
              <PlayCircle size={13} /> START MONITORING
            </button>
          ) : (
            <>
              <button onClick={togglePause} style={btnStyle(paused ? '#059669' : '#d69e2e', paused ? '#ecfdf5' : '#fffbeb')}>
                {paused ? <Play size={12} /> : <Pause size={12} />}
                {paused ? 'RESUME' : 'PAUSE'}
              </button>
              <button onClick={stop} style={btnStyle('#e53e3e', '#fff5f5')}>
                <StopCircle size={12} /> STOP
              </button>
            </>
          )}
          <button onClick={reset} style={btnStyle('#718096', '#f7fafc')}>
            <RotateCcw size={12} /> RESET
          </button>
          <button onClick={() => setShowCustomForm(v => !v)} style={btnStyle('#7c3aed', showCustomForm ? '#f5f3ff' : '#fafafa')}>
            <Send size={12} /> CUSTOM TX
          </button>
        </div>
      </div>

      {/* ── Content ── */}
      <div style={{ padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>

        {/* Metrics - only shown when user clicks "SHOW METRICS" */}
        {showMetrics && stats && (
          <div className="animate-fade-in">
            <MetricsBar stats={stats} />
          </div>
        )}

        {showMetrics && !stats && (
          <div style={{
            background: '#fff5f5', border: '1px solid var(--red-dim)', borderRadius: 8,
            padding: '12px', fontSize: 10, color: 'var(--red)',
          }}>
            ⚠️ No metrics available yet. Start monitoring to see real-time statistics.
          </div>
        )}

        {/* Custom Transaction Form */}
        {showCustomForm && (
          <div className="animate-fade-in" style={{
            background: '#ffffff', border: '1px solid #c4b5fd',
            borderRadius: 10, padding: '20px 24px',
            boxShadow: '0 4px 20px rgba(124,58,237,0.1)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <Send size={14} color="#7c3aed" />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: '#7c3aed' }}>
                Submit Custom Transaction
              </span>
              <span style={{ fontSize: 9, color: 'var(--text-muted)', marginLeft: 4 }}>
                — Craft a transaction and watch all 4 algorithms classify it in real-time
              </span>
            </div>

            <form onSubmit={handleCustomSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 14 }}>
                {[
                  { label: 'Amount (₹)', key: 'amount', type: 'number' },
                  { label: 'User 30-Day Avg (₹)', key: 'user_30day_avg', type: 'number' },
                  { label: 'Account Age (days)', key: 'account_age_days', type: 'number' },
                ].map(f => (
                  <div key={f.key}>
                    <label style={labelStyle}>{f.label}</label>
                    <input type={f.type} value={customForm[f.key]}
                      onChange={e => setCustomForm(p => ({ ...p, [f.key]: e.target.value }))}
                      style={inputStyle} />
                  </div>
                ))}

                <div>
                  <label style={labelStyle}>Merchant Category</label>
                  <select value={customForm.merchant_category}
                    onChange={e => setCustomForm(p => ({ ...p, merchant_category: e.target.value }))}
                    style={inputStyle}>
                    {MERCHANT_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label style={labelStyle}>Merchant Location</label>
                  <select value={customForm.merchant_location}
                    onChange={e => setCustomForm(p => ({
                      ...p,
                      merchant_location: e.target.value,
                      is_foreign_location: !['Mumbai','Delhi','Bengaluru','Chennai','Hyderabad','Kolkata','Pune'].includes(e.target.value),
                    }))}
                    style={inputStyle}>
                    {CITIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label style={labelStyle}>Home City</label>
                  <select value={customForm.user_home_city}
                    onChange={e => setCustomForm(p => ({ ...p, user_home_city: e.target.value }))}
                    style={inputStyle}>
                    {['Mumbai','Delhi','Bengaluru','Chennai','Hyderabad','Kolkata','Pune'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <label style={{ ...labelStyle, marginBottom: 0 }}>Flags</label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, cursor: 'pointer' }}>
                    <input type="checkbox" checked={customForm.is_foreign_location}
                      onChange={e => setCustomForm(p => ({ ...p, is_foreign_location: e.target.checked }))} />
                    Foreign Location
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, cursor: 'pointer' }}>
                    <input type="checkbox" checked={customForm.password_changed_recently}
                      onChange={e => setCustomForm(p => ({ ...p, password_changed_recently: e.target.checked }))} />
                    Password Changed (24h)
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button type="submit" disabled={submitting} style={{
                  ...btnStyle('#7c3aed', '#f5f3ff'),
                  padding: '8px 20px', fontSize: 11,
                  opacity: submitting ? 0.6 : 1,
                }}>
                  <Send size={12} /> {submitting ? 'PROCESSING...' : 'RUN PIPELINE →'}
                </button>
                {!stats && (
                  <span style={{ fontSize: 10, color: 'var(--amber)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Info size={11} /> Backend must be running on port 8000
                  </span>
                )}
              </div>
            </form>

            {/* Custom result */}
            {customResult && !customResult.error && (
              <div className="animate-fade-in" style={{
                marginTop: 16,
                background: customResult.label === 'FRAUDULENT' ? 'var(--red-bg)' : 'var(--green-bg)',
                border: `1px solid ${customResult.label === 'FRAUDULENT' ? 'var(--red-dim)' : 'var(--green-dim)'}`,
                borderRadius: 8, padding: '14px 16px',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: customResult.label === 'FRAUDULENT' ? 'var(--red)' : 'var(--green)' }}>
                    {customResult.label === 'FRAUDULENT' ? '🚨 FRAUDULENT' : '✅ LEGITIMATE'}
                  </span>
                  <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                    Confidence: {Math.round((customResult.confidence || 0) * 100)}%
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: customResult.fraud_reason ? 8 : 0 }}>
                  {(customResult.triggered_by || []).map(a => (
                    <span key={a} style={{ fontSize: 9, padding: '2px 8px', borderRadius: 4, background: 'rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.12)', color: 'var(--text-secondary)' }}>
                      {a}
                    </span>
                  ))}
                </div>
                {customResult.fraud_reason && (
                  <div style={{ fontSize: 9, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {customResult.fraud_reason}
                  </div>
                )}
                <button onClick={() => setSelectedTx(customResult)} style={{ marginTop: 10, ...btnStyle('#7c3aed', '#f5f3ff'), fontSize: 9 }}>
                  View Full Pipeline Breakdown →
                </button>
              </div>
            )}
            {customResult?.error && (
              <div style={{ marginTop: 12, fontSize: 10, color: 'var(--red)', background: 'var(--red-bg)', padding: '8px 12px', borderRadius: 6 }}>
                {customResult.error}
              </div>
            )}
          </div>
        )}

        {/* NOT-STARTED overlay */}
        {!streaming && transactions.length === 0 && (
          <div className="animate-fade-in" style={{
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            background: '#ffffff', border: '2px dashed var(--border)', borderRadius: 12,
            padding: '60px 40px', gap: 16, minHeight: 360,
          }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'rgba(5,150,105,0.08)', border: '2px solid rgba(5,150,105,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              animation: 'float 3s ease-in-out infinite',
            }}>
              <PlayCircle size={40} color="#059669" />
            </div>
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: 'var(--text-primary)', marginBottom: 8 }}>
                Ready to Monitor
              </h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 400, lineHeight: 1.7 }}>
                Click <strong>START MONITORING</strong> above to begin the live transaction stream. Each transaction is processed through all 4 algorithm stages. Click any card to inspect the pipeline.
              </p>
            </div>
            <button onClick={start} style={{
              ...btnStyle('#059669', '#ecfdf5'),
              padding: '12px 32px', fontSize: 13,
              boxShadow: '0 4px 20px rgba(5,150,105,0.25)',
            }}>
              <PlayCircle size={16} /> START MONITORING
            </button>
            <p style={{ fontSize: 10, color: 'var(--text-muted)' }}>
              Or use <strong>CUSTOM TX</strong> to manually submit a transaction
            </p>
          </div>
        )}

        {/* Main grid — shown once streaming has started */}
        {(streaming || transactions.length > 0) && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 320px', gap: 12 }}>

            {/* Live Feed */}
            <div style={cardStyle}>
              <SectionHeader icon={<Shield size={10} />}>LIVE TRANSACTION FEED</SectionHeader>
              <p style={{ fontSize: 9, color: 'var(--text-muted)', marginBottom: 8 }}>
                Click any card to inspect the full algorithm pipeline →
              </p>
              <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <TransactionFeed transactions={transactions} onSelectTx={setSelectedTx} />
              </div>
            </div>

            {/* Charts */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ ...cardStyle, height: 180 }}>
                <SectionHeader>FRAUD vs LEGITIMATE · ROLLING WINDOW</SectionHeader>
                <FraudTimeline transactions={transactions} />
              </div>
              <div style={{ ...cardStyle, height: 150 }}>
                <SectionHeader>ALGORITHM DETECTIONS · BAR</SectionHeader>
                <AlgorithmHeatmap algoStats={stats?.algorithm_counts} />
              </div>
              <div style={{ ...cardStyle, height: 200 }}>
                <SectionHeader>ALGORITHM BREAKDOWN · PIE</SectionHeader>
                <AlgorithmBreakdown algoStats={stats?.algorithm_counts} />
              </div>
            </div>

            {/* Alerts */}
            <div style={cardStyle}>
              <SectionHeader color="var(--red)">
                FRAUD ALERTS
                {alerts.length > 0 && (
                  <span style={{ marginLeft: 8, background: 'var(--red)', color: '#fff', fontSize: 9, padding: '1px 6px', borderRadius: 3 }}>
                    {alerts.length}
                  </span>
                )}
              </SectionHeader>
              <p style={{ fontSize: 9, color: 'var(--text-muted)', marginBottom: 8 }}>
                Click any alert to see which algorithms triggered it →
              </p>
              <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <AlertPanel alerts={alerts} onSelectTx={setSelectedTx} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Transaction Inspector Drawer */}
      {selectedTx && (
        <TransactionInspector tx={selectedTx} onClose={() => setSelectedTx(null)} />
      )}

      {/* Algorithm Explorer Modal */}
      {showAlgoExplorer && (
        <AlgorithmExplorer onClose={() => setShowAlgoExplorer(false)} />
      )}

      {/* Algorithm Comparison Modal */}
      {showAlgoComparison && (
        <AlgorithmComparison onClose={() => setShowAlgoComparison(false)} />
      )}
    </div>
  );
}

function SectionHeader({ children, color = 'var(--text-muted)', icon }) {
  return (
    <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.14em', color, textTransform: 'uppercase', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
      {icon}{children}
    </div>
  );
}

const cardStyle = {
  background: '#ffffff',
  border: '1px solid var(--border)',
  borderRadius: 10, padding: '14px',
  display: 'flex', flexDirection: 'column',
  overflow: 'hidden', height: 520,
  boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
};

const labelStyle = { display: 'block', fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 };
const inputStyle = {
  width: '100%', padding: '7px 10px', borderRadius: 6,
  border: '1px solid var(--border)', background: 'var(--bg-secondary)',
  fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)',
  outline: 'none',
};

function btnStyle(color, bg = '#fff') {
  return {
    display: 'inline-flex', alignItems: 'center', gap: 5,
    background: bg, border: `1px solid ${color}`,
    color, borderRadius: 6, padding: '6px 12px',
    fontSize: 9, fontFamily: 'var(--font-mono)', fontWeight: 700,
    cursor: 'pointer', letterSpacing: '0.08em', transition: 'all 0.15s',
  };
}
