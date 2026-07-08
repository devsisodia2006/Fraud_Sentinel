# 🛡️ Fraud Sentinel — Real-Time Banking Fraud Detection System

A full-stack real-time banking fraud detection dashboard that processes live transaction streams using a **4-algorithm ensemble pipeline**, built as a Design and Analysis of Algorithms (DAA) project.

![Tech Stack](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi)
![Tech Stack](https://img.shields.io/badge/Frontend-React.js-61DAFB?style=flat-square&logo=react)
![Tech Stack](https://img.shields.io/badge/Streaming-WebSocket-FFA500?style=flat-square)
![Tech Stack](https://img.shields.io/badge/Charts-Recharts-FF6B6B?style=flat-square)

---

## 📋 Overview

Fraud Sentinel demonstrates how classic DAA algorithms can be combined into a practical fraud detection system. Each transaction flows through a **4-stage pipeline** where different algorithms analyze different dimensions of fraud:

| Stage | Algorithm | Time Complexity | What It Detects |
|-------|-----------|----------------|-----------------|
| 1 | **Merge Sort** | O(n log n) | Velocity attacks — burst micro-transactions followed by a big purchase |
| 2 | **Boyer-Moore + Horspool** | O(n/m) avg | Pattern matching — encoded transaction sequences matched against 6 known fraud signatures |
| 3 | **Divide & Conquer** | O(n log n) | Time-window anomalies — statistical outliers in spending patterns |
| 4 | **Decision Tree** | O(d) = O(1) | Rule-based classification — amount vs average, foreign location, account flags |

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────┐
│  Transaction Generator (50 synthetic users)       │
│  ~2-3 transactions/sec, 22% fraud injection       │
└──────────────────┬───────────────────────────────┘
                   ▼
┌──────────────────────────────────────────────────┐
│  Fraud Pipeline Orchestrator                      │
│  Stage 1 → Stage 2 → Stage 3 → Stage 4           │
│  (Merge Sort → Boyer-Moore → D&C → Decision Tree)│
└──────────────────┬───────────────────────────────┘
                   ▼
┌──────────────────────────────────────────────────┐
│  WebSocket Stream (ws://localhost:8000)            │
│  JSON: {transaction, stats}                       │
└──────────────────┬───────────────────────────────┘
                   ▼
┌──────────────────────────────────────────────────┐
│  React Dashboard (http://localhost:3000)           │
│  Live Feed | Charts | Alerts | Inspector          │
└──────────────────────────────────────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm

### Backend Setup
```bash
cd fraud-detection/backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend Setup
```bash
cd fraud-detection/frontend
npm install
npm start
```

### Access
- **Dashboard:** http://localhost:3000
- **API Docs:** http://localhost:8000/docs
- **Health Check:** http://localhost:8000/health

---

## 📁 Project Structure

```
Fraud_Sentinel/
├── fraud-detection/
│   ├── backend/
│   │   ├── main.py                    # FastAPI entry point + WebSocket endpoint
│   │   ├── requirements.txt           # Python dependencies
│   │   ├── algorithms/
│   │   │   ├── merge_sort.py          # Stage 1: Velocity detection
│   │   │   ├── boyer_moore.py         # Stage 2: Signature matching (primary)
│   │   │   ├── horspool.py            # Stage 2: Signature matching (confirmation)
│   │   │   ├── divide_conquer.py      # Stage 3: Window anomaly analysis
│   │   │   └── decision_tree.py       # Stage 4: Rule-based classifier
│   │   ├── engine/
│   │   │   ├── fraud_pipeline.py      # Pipeline orchestrator
│   │   │   ├── fraud_signatures.py    # 6 known fraud patterns (encoded strings)
│   │   │   └── transaction_generator.py # Synthetic transaction stream
│   │   └── models/
│   │       └── transaction.py         # Pydantic data model
│   └── frontend/
│       ├── public/
│       ├── src/
│       │   ├── App.jsx                # 3-phase UI controller
│       │   ├── hooks/
│       │   │   └── useWebSocket.js    # WebSocket connection manager
│       │   └── components/
│       │       ├── LandingScreen.jsx   # Phase 1: Introduction
│       │       ├── InitSequence.jsx    # Phase 2: Boot animation
│       │       ├── Dashboard.jsx       # Phase 3: Main monitoring
│       │       ├── TransactionFeed.jsx # Live transaction list
│       │       ├── TransactionCard.jsx # Individual transaction card
│       │       ├── TransactionInspector.jsx # Pipeline breakdown drawer
│       │       ├── AlertPanel.jsx      # Fraud alerts panel
│       │       ├── MetricsBar.jsx      # KPI counters
│       │       ├── AlgorithmExplorer.jsx    # Algorithm details modal
│       │       ├── AlgorithmComparison.jsx  # Side-by-side comparison
│       │       ├── AlgorithmHeatmap.jsx     # Detection count bar chart
│       │       └── charts/
│       │           ├── FraudTimeline.jsx    # Fraud vs legitimate timeline
│       │           └── AlgorithmBreakdown.jsx # Detection pie chart
│       └── package.json
├── BUILD_INSTRUCTIONS.md
└── README.md
```

---

## 🖥️ Dashboard Features

### Three-Phase UI
1. **Landing Screen** — Algorithm overview cards with complexity analysis
2. **Init Sequence** — Cinematic boot animation loading each algorithm module
3. **Live Dashboard** — Real-time monitoring with interactive controls

### Interactive Controls
- **START/PAUSE/STOP** — Control the transaction stream
- **ALGORITHMS** — Modal with pseudocode and complexity for each algorithm
- **COMPARE** — Side-by-side algorithm performance comparison
- **SHOW METRICS** — Live KPIs (fraud rate, TPS, amount saved)
- **CUSTOM TX** — Submit your own transaction through the pipeline
- **Click any transaction** — Opens pipeline inspector showing all 4 stages

---

## 🔬 Algorithm Details

### Stage 1: Merge Sort — Velocity Detection
Sorts user transaction history by timestamp using merge sort, then scans for 5+ micro-transactions (<₹50) within a 60-second window followed by a high-value purchase (>10× the micro average).

### Stage 2: Boyer-Moore + Horspool — Signature Matching
Encodes each transaction as a 3-character symbol (Category + Amount + Location). The encoded transaction sequence is searched against 6 known fraud patterns using Boyer-Moore string matching, with Horspool as a confirmation pass.

**Known Fraud Signatures:**
| ID | Pattern | Description |
|----|---------|-------------|
| SIG001 | `GsDGsDExD` | Card testing → large electronics |
| SIG002 | `AmFOhF` | Foreign ATM laundering |
| SIG003 | `LhDLxD` | Rapid luxury sequence |
| SIG004 | `CmDCmDCxD` | Crypto pump pattern |
| SIG005 | `TxFAxF` | Travel account takeover |
| SIG006 | `GsDRsDExD` | Micro-to-macro jump |

### Stage 3: Divide & Conquer — Window Analysis
Recursively divides the recent 20 transactions into sub-windows (max depth 4). Each leaf window is scored for amount variance, foreign transaction ratio, and luxury/crypto count. Results are merged bottom-up, taking the maximum anomaly score.

### Stage 4: Decision Tree — Binary Classification
Evaluates 5 independent risk factors: amount vs 30-day average (+0.35), foreign location (+0.20), luxury/crypto category (+0.25), recent password change (+0.25), new account with large amount (+0.20). Total score ≥ 0.40 = FRAUDULENT.

---

## 📊 Complexity Summary

| Algorithm | Average Case | Worst Case | Space |
|-----------|-------------|------------|-------|
| Merge Sort | O(n log n) | O(n log n) | O(n) |
| Boyer-Moore | O(n/m) | O(nm) | O(m) |
| Horspool | O(n/m) | O(nm) | O(m) |
| Divide & Conquer | O(n log n) | O(n log n) | O(n) |
| Decision Tree | O(1) | O(1) | O(1) |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.12, FastAPI, Uvicorn |
| Frontend | React.js 18, Recharts, Lucide React |
| Communication | WebSocket (native FastAPI) |
| Data | Synthetic in-memory generator |

---

## 📝 License

This project is for academic purposes — Design and Analysis of Algorithms course project.
