import { useState, useEffect, useRef, useCallback } from 'react';

const WS_URL = 'ws://localhost:8000/ws/transactions';
const MAX_TRANSACTIONS = 150;
const MAX_ALERTS = 40;

export default function useWebSocket() {
  const [transactions, setTransactions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState(null);
  const [connected, setConnected] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [paused, setPaused] = useState(false);
  const wsRef = useRef(null);
  const pausedRef = useRef(false);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    const ws = new WebSocket(WS_URL);

    ws.onopen = () => { setConnected(true); setStreaming(true); };
    ws.onclose = () => {
      setConnected(false);
      setStreaming(false);
    };
    ws.onerror = () => { setConnected(false); };

    ws.onmessage = (event) => {
      if (pausedRef.current) return;
      const { transaction: tx, stats: s } = JSON.parse(event.data);
      setTransactions(prev => [tx, ...prev].slice(0, MAX_TRANSACTIONS));
      setStats(s);
      if (tx.label === 'FRAUDULENT') {
        setAlerts(prev => [tx, ...prev].slice(0, MAX_ALERTS));
      }
    };

    wsRef.current = ws;
  }, []);

  const start = useCallback(() => {
    connect();
  }, [connect]);

  const stop = useCallback(() => {
    wsRef.current?.close();
    setStreaming(false);
    setConnected(false);
  }, []);

  const togglePause = useCallback(() => {
    pausedRef.current = !pausedRef.current;
    setPaused(p => !p);
  }, []);

  const reset = useCallback(async () => {
    await fetch('http://localhost:8000/reset');
    setTransactions([]);
    setAlerts([]);
    setStats(null);
  }, []);

  // Cleanup only — no auto-connect
  useEffect(() => {
    return () => wsRef.current?.close();
  }, []);

  return { transactions, alerts, stats, connected, streaming, paused, start, stop, togglePause, reset };
}
