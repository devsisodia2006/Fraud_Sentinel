import React, { useState } from 'react';
import LandingScreen from './components/LandingScreen';
import InitSequence from './components/InitSequence';
import Dashboard from './components/Dashboard';

// Phases: 'landing' → 'init' → 'dashboard'
export default function App() {
  const [phase, setPhase] = useState('landing');

  if (phase === 'landing') return <LandingScreen onLaunch={() => setPhase('init')} />;
  if (phase === 'init')    return <InitSequence onComplete={() => setPhase('dashboard')} />;
  return <Dashboard />;
}
