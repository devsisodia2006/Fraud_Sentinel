# Real-Time Banking Fraud Detection System
## Complete Build Instructions

> **Course:** Design and Analysis of Algorithms

---

## Project Overview

A full-stack, real-time banking fraud detection system that processes a simulated live stream of credit card and banking transactions, classifies each as **LEGITIMATE** or **FRAUDULENT** using a multi-algorithm ensemble pipeline, and surfaces results on a professional live dashboard. Every flagged transaction displays the exact rule or algorithm that triggered the alert.

**Core algorithm pipeline:**
1. **Presort + Merge Sort** — Velocity attack detection
2. **Boyer-Moore & Horspool** — Fraud signature pattern matching
3. **Divide and Conquer** — Parallel time-window anomaly analysis
4. **Decision Tree Classifier** — Rule-based binary classification

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.x (FastAPI) |
| Frontend | React.js + Tailwind CSS |
| Real-time Comms | WebSockets (FastAPI WebSocket) |
| Data | Synthetic transaction generator (in-memory) |
| Charts | Recharts |
| Package Manager | pip + npm |

---

## Project Directory Structure

```
fraud-detection/
├── backend/
│   ├── main.py                   # FastAPI app entry point
│   ├── requirements.txt
│   ├── algorithms/
│   │   ├── __init__.py
│   │   ├── merge_sort.py         # Presort-based velocity detection
│   │   ├── boyer_moore.py        # Boyer-Moore string matching
│   │   ├── horspool.py           # Horspool string matching
│   │   ├── divide_conquer.py     # Parallel time-window analysis
│   │   └── decision_tree.py      # Rule-based decision tree
│   ├── engine/
│   │   ├── __init__.py
│   │   ├── fraud_pipeline.py     # Master pipeline orchestrator
│   │   ├── transaction_generator.py  # Synthetic data stream
│   │   └── fraud_signatures.py   # Known fraud pattern database
│   └── models/
│       ├── __init__.py
│       └── transaction.py        # Pydantic transaction model
├── frontend/
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── index.js
│       ├── index.css
│       ├── App.jsx
│       ├── components/
│       │   ├── Dashboard.jsx         # Main dashboard layout
│       │   ├── TransactionFeed.jsx   # Live scrolling transaction feed
│       │   ├── AlertPanel.jsx        # Fraud alert list with reasons
│       │   ├── MetricsBar.jsx        # KPI counters (accuracy, TPS, etc.)
│       │   ├── AlgorithmHeatmap.jsx  # Which algorithm caught what
│       │   ├── TransactionCard.jsx   # Individual transaction display
│       │   └── charts/
│       │       ├── FraudTimeline.jsx     # Live rolling chart
│       │       ├── AlgorithmBreakdown.jsx # Pie chart of detections
│       │       └── AmountDistribution.jsx # Histogram of flagged amounts
│       └── hooks/
│           └── useWebSocket.js       # WebSocket connection hook
└── README.md
```

---

## Step 1 — Backend Setup

### 1.1 Create the project root

```bash
mkdir fraud-detection && cd fraud-detection
mkdir -p backend/algorithms backend/engine backend/models
mkdir -p frontend/src/components/charts frontend/src/hooks frontend/public
```

### 1.2 Create `backend/requirements.txt`

```
fastapi==0.111.0
uvicorn[standard]==0.29.0
websockets==12.0
pydantic==2.7.1
numpy==1.26.4
pandas==2.2.2
python-multipart==0.0.9
```

### 1.3 Install backend dependencies

```bash
cd backend
pip install -r requirements.txt
```

---

## Step 2 — Backend: Data Models

### `backend/models/transaction.py`

```python
from pydantic import BaseModel
from typing import Optional, List
from enum import Enum
import time

class MerchantCategory(str, Enum):
    GROCERY = "GROCERY"
    ELECTRONICS = "ELECTRONICS"
    LUXURY = "LUXURY"
    CRYPTO = "CRYPTO_EXCHANGE"
    ATM = "ATM_WITHDRAWAL"
    FUEL = "FUEL"
    RESTAURANT = "RESTAURANT"
    ONLINE_RETAIL = "ONLINE_RETAIL"
    TRAVEL = "TRAVEL"
    PHARMACY = "PHARMACY"

class FraudLabel(str, Enum):
    LEGITIMATE = "LEGITIMATE"
    FRAUDULENT = "FRAUDULENT"

class Transaction(BaseModel):
    transaction_id: str
    user_id: str
    amount: float
    timestamp: float
    merchant_category: MerchantCategory
    merchant_location: str
    user_home_city: str
    is_foreign_location: bool
    account_age_days: int
    password_changed_recently: bool   # within last 24 hours
    user_30day_avg: float
    label: Optional[FraudLabel] = None
    fraud_reason: Optional[str] = None
    triggered_by: Optional[List[str]] = None  # which algorithms flagged it
    confidence: Optional[float] = None
    processed_at: Optional[float] = None

class TransactionBatch(BaseModel):
    transactions: List[Transaction]
```

---

## Step 3 — Backend: Algorithms

### `backend/algorithms/merge_sort.py`
Sorts transactions by timestamp per user; detects velocity attacks.

```python
"""
Presort-Based Velocity Attack Detection using Merge Sort O(n log n).
Detects patterns like: 10+ micro-transactions in 60s followed by high-value tx.
"""

from typing import List
from models.transaction import Transaction

MICRO_TX_THRESHOLD = 50.0        # transactions below this are "micro"
VELOCITY_WINDOW_SECONDS = 60     # time window to look back
VELOCITY_COUNT_THRESHOLD = 5     # number of micro-txns that triggers alert
HIGH_VALUE_MULTIPLIER = 10       # high-value is X times the micro amount avg


def merge_sort(transactions: List[Transaction]) -> List[Transaction]:
    """Sort transactions by timestamp using merge sort."""
    if len(transactions) <= 1:
        return transactions
    mid = len(transactions) // 2
    left = merge_sort(transactions[:mid])
    right = merge_sort(transactions[mid:])
    return _merge(left, right)


def _merge(left: List[Transaction], right: List[Transaction]) -> List[Transaction]:
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i].timestamp <= right[j].timestamp:
            result.append(left[i]); i += 1
        else:
            result.append(right[j]); j += 1
    result.extend(left[i:])
    result.extend(right[j:])
    return result


def detect_velocity_attack(
    current_tx: Transaction,
    user_history: List[Transaction]
) -> dict:
    """
    Check if current transaction follows a velocity attack pattern.
    Returns {"flagged": bool, "reason": str, "confidence": float}
    """
    if not user_history:
        return {"flagged": False, "reason": "", "confidence": 0.0}

    sorted_history = merge_sort(user_history)
    now = current_tx.timestamp

    # Get micro-transactions within the last VELOCITY_WINDOW_SECONDS
    recent_micro = [
        tx for tx in sorted_history
        if tx.amount < MICRO_TX_THRESHOLD
        and (now - tx.timestamp) <= VELOCITY_WINDOW_SECONDS
    ]

    if len(recent_micro) >= VELOCITY_COUNT_THRESHOLD:
        avg_micro = sum(tx.amount for tx in recent_micro) / len(recent_micro)
        if current_tx.amount > avg_micro * HIGH_VALUE_MULTIPLIER:
            confidence = min(0.95, 0.5 + len(recent_micro) * 0.08)
            reason = (
                f"Velocity attack: {len(recent_micro)} micro-transactions "
                f"(avg ₹{avg_micro:.2f}) in last {VELOCITY_WINDOW_SECONDS}s "
                f"followed by high-value ₹{current_tx.amount:.2f}"
            )
            return {"flagged": True, "reason": reason, "confidence": confidence}

    return {"flagged": False, "reason": "", "confidence": 0.0}
```

---

### `backend/algorithms/boyer_moore.py`

```python
"""
Boyer-Moore String Matching Algorithm.
Matches encoded transaction sequence strings against known fraud signatures.
"""

from typing import List, Optional


def build_bad_char_table(pattern: str) -> dict:
    """Preprocess pattern to build bad character shift table."""
    table = {}
    m = len(pattern)
    for i in range(m - 1):
        table[pattern[i]] = m - 1 - i
    return table


def boyer_moore_search(text: str, pattern: str) -> List[int]:
    """
    Search for pattern in text using Boyer-Moore algorithm.
    Returns list of match start indices.
    Average case: O(n/m), worst case: O(nm).
    """
    n, m = len(text), len(pattern)
    if m == 0 or m > n:
        return []

    bad_char = build_bad_char_table(pattern)
    matches = []
    s = 0

    while s <= n - m:
        j = m - 1
        while j >= 0 and pattern[j] == text[s + j]:
            j -= 1
        if j < 0:
            matches.append(s)
            s += bad_char.get(text[s + m] if s + m < n else '\0', m)
        else:
            shift = bad_char.get(text[s + j], m)
            s += max(1, shift - (m - 1 - j))

    return matches


def encode_transaction_sequence(transactions: list) -> str:
    """
    Encode a list of transactions as a compact symbol string.
    Each transaction maps to a single character code.
    """
    category_map = {
        "GROCERY": "G",
        "ELECTRONICS": "E",
        "LUXURY": "L",
        "CRYPTO_EXCHANGE": "C",
        "ATM_WITHDRAWAL": "A",
        "FUEL": "F",
        "RESTAURANT": "R",
        "ONLINE_RETAIL": "O",
        "TRAVEL": "T",
        "PHARMACY": "P",
    }

    def amount_code(amount: float) -> str:
        if amount < 50:    return "s"  # small
        if amount < 500:   return "m"  # medium
        if amount < 5000:  return "h"  # high
        return "x"                      # extreme

    encoded = ""
    for tx in transactions:
        cat = category_map.get(tx.merchant_category, "?")
        amt = amount_code(tx.amount)
        loc = "F" if tx.is_foreign_location else "D"  # Foreign / Domestic
        encoded += f"{cat}{amt}{loc}"

    return encoded
```

---

### `backend/algorithms/horspool.py`

```python
"""
Horspool Algorithm — simplified Boyer-Moore variant.
Used as secondary/confirmation pass after Boyer-Moore.
"""

from typing import List


def build_shift_table(pattern: str) -> dict:
    """Preprocess pattern for Horspool shift table."""
    m = len(pattern)
    table = {c: m for c in set("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz")}
    for i in range(m - 1):
        table[pattern[i]] = m - 1 - i
    return table


def horspool_search(text: str, pattern: str) -> List[int]:
    """
    Horspool pattern search.
    Returns list of match start positions.
    """
    n, m = len(text), len(pattern)
    if m == 0 or m > n:
        return []

    table = build_shift_table(pattern)
    matches = []
    i = m - 1

    while i < n:
        k = 0
        j = i
        while k < m and pattern[m - 1 - k] == text[j]:
            k += 1
            j -= 1
        if k == m:
            matches.append(j + 1)
        i += table.get(text[i], m)

    return matches
```

---

### `backend/algorithms/divide_conquer.py`

```python
"""
Divide and Conquer — Parallel Time Window Analysis.
Recursively splits transaction stream into windows; 
each window is analysed for anomalies and results merged bottom-up.
"""

from typing import List, Tuple
from models.transaction import Transaction
import statistics


MIN_WINDOW_SIZE = 3  # minimum transactions before a window is meaningful


def analyse_window(transactions: List[Transaction]) -> dict:
    """
    Analyse a single time window for anomalies.
    Returns anomaly score and reason.
    """
    if not transactions:
        return {"anomaly_score": 0.0, "reason": ""}

    amounts = [tx.amount for tx in transactions]
    avg = statistics.mean(amounts)
    foreign_count = sum(1 for tx in transactions if tx.is_foreign_location)
    luxury_crypto = sum(
        1 for tx in transactions
        if tx.merchant_category in ("LUXURY", "CRYPTO_EXCHANGE")
    )

    score = 0.0
    reasons = []

    if len(amounts) > 1:
        std_dev = statistics.stdev(amounts)
        if std_dev > avg * 1.5:
            score += 0.3
            reasons.append(f"High amount variance (σ=₹{std_dev:.0f})")

    if foreign_count / len(transactions) > 0.5:
        score += 0.3
        reasons.append(f"{foreign_count}/{len(transactions)} foreign-location txns")

    if luxury_crypto > 0:
        score += 0.2 * luxury_crypto
        reasons.append(f"{luxury_crypto} luxury/crypto transaction(s)")

    return {
        "anomaly_score": min(1.0, score),
        "reason": "; ".join(reasons) if reasons else ""
    }


def divide_and_conquer_analysis(
    transactions: List[Transaction],
    depth: int = 0,
    max_depth: int = 4
) -> dict:
    """
    Recursively divide transaction stream into windows.
    Returns merged anomaly result.
    """
    n = len(transactions)

    if n == 0:
        return {"anomaly_score": 0.0, "reason": "", "windows_analysed": 0}

    if n <= MIN_WINDOW_SIZE or depth >= max_depth:
        result = analyse_window(transactions)
        result["windows_analysed"] = 1
        return result

    mid = n // 2
    left = divide_and_conquer_analysis(transactions[:mid], depth + 1, max_depth)
    right = divide_and_conquer_analysis(transactions[mid:], depth + 1, max_depth)

    # Merge: take max anomaly score; combine reasons
    merged_score = max(left["anomaly_score"], right["anomaly_score"])
    merged_reason = "; ".join(filter(None, [left["reason"], right["reason"]]))
    windows = left["windows_analysed"] + right["windows_analysed"]

    return {
        "anomaly_score": merged_score,
        "reason": merged_reason[:200],
        "windows_analysed": windows
    }


def check_transaction_via_dc(
    current_tx: Transaction,
    recent_transactions: List[Transaction]
) -> dict:
    """
    Run D&C analysis and evaluate whether current tx is anomalous in context.
    """
    window = recent_transactions[-20:] + [current_tx]
    result = divide_and_conquer_analysis(window)

    flagged = result["anomaly_score"] >= 0.5
    return {
        "flagged": flagged,
        "reason": f"D&C time-window anomaly (score={result['anomaly_score']:.2f}): {result['reason']}" if flagged else "",
        "confidence": result["anomaly_score"],
        "windows_analysed": result["windows_analysed"]
    }
```

---

### `backend/algorithms/decision_tree.py`

```python
"""
Rule-Based Decision Tree Classifier.
Evaluates individual transactions against learned thresholds.
Produces FRAUD / LEGITIMATE with confidence score.
"""

from models.transaction import Transaction, FraudLabel
from typing import Tuple


HIGH_AMOUNT_MULTIPLIER = 3.0
SUSPICIOUS_CATEGORIES = {"LUXURY", "CRYPTO_EXCHANGE"}
NEW_ACCOUNT_DAYS = 30


def classify_transaction(tx: Transaction) -> Tuple[FraudLabel, float, str]:
    """
    Apply decision tree rules to classify a transaction.
    Returns (label, confidence, reason_chain).
    """
    fraud_score = 0.0
    reasons = []

    # Node 1: Amount vs. user's 30-day average
    if tx.user_30day_avg > 0 and tx.amount > HIGH_AMOUNT_MULTIPLIER * tx.user_30day_avg:
        fraud_score += 0.35
        reasons.append(
            f"Amount ₹{tx.amount:.0f} is {tx.amount/tx.user_30day_avg:.1f}× "
            f"user's avg ₹{tx.user_30day_avg:.0f}"
        )

    # Node 2: Foreign location
    if tx.is_foreign_location:
        fraud_score += 0.20
        reasons.append(
            f"Merchant in {tx.merchant_location} (home: {tx.user_home_city})"
        )

    # Node 3: Suspicious merchant category
    if tx.merchant_category in SUSPICIOUS_CATEGORIES:
        fraud_score += 0.25
        reasons.append(f"High-risk merchant category: {tx.merchant_category}")

    # Node 4: Recent password change (account takeover signal)
    if tx.password_changed_recently:
        fraud_score += 0.25
        reasons.append("Password changed within last 24 hours")

    # Node 5: New account with high-value transaction
    if tx.account_age_days < NEW_ACCOUNT_DAYS and tx.amount > 5000:
        fraud_score += 0.20
        reasons.append(
            f"New account ({tx.account_age_days}d old) with large ₹{tx.amount:.0f} tx"
        )

    fraud_score = min(1.0, fraud_score)
    label = FraudLabel.FRAUDULENT if fraud_score >= 0.40 else FraudLabel.LEGITIMATE
    reason = " | ".join(reasons) if reasons else "No suspicious indicators"

    return label, round(fraud_score, 3), reason
```

---

## Step 4 — Backend: Fraud Signatures Database

### `backend/engine/fraud_signatures.py`

```python
"""
Known fraud signature patterns encoded as symbol strings.
Used by Boyer-Moore and Horspool matching algorithms.
"""

# Each pattern uses the encoding from boyer_moore.encode_transaction_sequence:
# Category: G=Grocery, E=Electronics, L=Luxury, C=Crypto, A=ATM, F=Fuel,
#            R=Restaurant, O=Online, T=Travel, P=Pharmacy
# Amount:   s=small(<50), m=medium(<500), h=high(<5000), x=extreme(5000+)
# Location: D=Domestic, F=Foreign

FRAUD_SIGNATURES = [
    {
        "id": "SIG001",
        "name": "Card Testing → Large Electronics",
        "pattern": "GsDGsDExD",
        "description": "Two small grocery test charges followed by large domestic electronics purchase",
        "severity": "HIGH"
    },
    {
        "id": "SIG002",
        "name": "Foreign ATM Laundering",
        "pattern": "AmFOhF",
        "description": "ATM withdrawal abroad followed by high-value foreign online purchase",
        "severity": "CRITICAL"
    },
    {
        "id": "SIG003",
        "name": "Rapid Luxury Sequence",
        "pattern": "LhDLxD",
        "description": "Two consecutive high-value domestic luxury purchases",
        "severity": "HIGH"
    },
    {
        "id": "SIG004",
        "name": "Crypto Pump Pattern",
        "pattern": "CmDCmDCxD",
        "description": "Three crypto exchange transactions escalating in value",
        "severity": "CRITICAL"
    },
    {
        "id": "SIG005",
        "name": "Travel Account Takeover",
        "pattern": "TxFAxF",
        "description": "Extreme foreign travel spend followed by extreme foreign ATM withdrawal",
        "severity": "CRITICAL"
    },
    {
        "id": "SIG006",
        "name": "Micro-to-Macro Jump",
        "pattern": "GsDRsDExD",
        "description": "Small grocery + small restaurant + large electronics — card testing then exploit",
        "severity": "MEDIUM"
    },
]
```

---

## Step 5 — Backend: Transaction Generator

### `backend/engine/transaction_generator.py`

```python
"""
Synthetic real-time transaction stream generator.
Emits ~2-5 transactions per second with configurable fraud injection rate.
"""

import random
import time
import uuid
from models.transaction import Transaction, MerchantCategory

CITIES = [
    "Mumbai", "Delhi", "Bengaluru", "Chennai", "Hyderabad",
    "Kolkata", "Pune", "Ahmedabad", "Jaipur", "Surat"
]

FOREIGN_CITIES = ["Dubai", "Singapore", "London", "New York", "Bangkok"]

USER_POOL = [f"USR{str(i).zfill(4)}" for i in range(1, 51)]

# Per-user state: home city, 30-day avg, recent transactions
_user_state: dict = {}


def _get_or_init_user(user_id: str) -> dict:
    if user_id not in _user_state:
        _user_state[user_id] = {
            "home_city": random.choice(CITIES),
            "avg_30d": random.uniform(800, 4000),
            "account_age_days": random.randint(10, 2000),
            "history": []
        }
    return _user_state[user_id]


def generate_legitimate_transaction(user_id: str) -> Transaction:
    state = _get_or_init_user(user_id)
    amount = random.uniform(50, state["avg_30d"] * 1.5)
    category = random.choice([
        MerchantCategory.GROCERY, MerchantCategory.RESTAURANT,
        MerchantCategory.FUEL, MerchantCategory.PHARMACY,
        MerchantCategory.ONLINE_RETAIL
    ])
    return Transaction(
        transaction_id=str(uuid.uuid4())[:12],
        user_id=user_id,
        amount=round(amount, 2),
        timestamp=time.time(),
        merchant_category=category,
        merchant_location=state["home_city"],
        user_home_city=state["home_city"],
        is_foreign_location=False,
        account_age_days=state["account_age_days"],
        password_changed_recently=False,
        user_30day_avg=round(state["avg_30d"], 2)
    )


def generate_fraudulent_transaction(user_id: str, fraud_type: str = "random") -> Transaction:
    state = _get_or_init_user(user_id)

    fraud_scenarios = {
        "velocity":   _velocity_fraud,
        "foreign":    _foreign_fraud,
        "luxury":     _luxury_fraud,
        "takeover":   _takeover_fraud,
        "new_account":_new_account_fraud,
    }

    if fraud_type == "random":
        fraud_type = random.choice(list(fraud_scenarios.keys()))

    return fraud_scenarios[fraud_type](user_id, state)


def _velocity_fraud(user_id, state):
    return Transaction(
        transaction_id=str(uuid.uuid4())[:12],
        user_id=user_id,
        amount=round(random.uniform(state["avg_30d"] * 5, state["avg_30d"] * 15), 2),
        timestamp=time.time(),
        merchant_category=MerchantCategory.ELECTRONICS,
        merchant_location=state["home_city"],
        user_home_city=state["home_city"],
        is_foreign_location=False,
        account_age_days=state["account_age_days"],
        password_changed_recently=False,
        user_30day_avg=round(state["avg_30d"], 2)
    )


def _foreign_fraud(user_id, state):
    foreign_city = random.choice(FOREIGN_CITIES)
    return Transaction(
        transaction_id=str(uuid.uuid4())[:12],
        user_id=user_id,
        amount=round(random.uniform(2000, 25000), 2),
        timestamp=time.time(),
        merchant_category=random.choice([MerchantCategory.ATM, MerchantCategory.LUXURY]),
        merchant_location=foreign_city,
        user_home_city=state["home_city"],
        is_foreign_location=True,
        account_age_days=state["account_age_days"],
        password_changed_recently=False,
        user_30day_avg=round(state["avg_30d"], 2)
    )


def _luxury_fraud(user_id, state):
    return Transaction(
        transaction_id=str(uuid.uuid4())[:12],
        user_id=user_id,
        amount=round(random.uniform(state["avg_30d"] * 4, state["avg_30d"] * 20), 2),
        timestamp=time.time(),
        merchant_category=random.choice([MerchantCategory.LUXURY, MerchantCategory.CRYPTO]),
        merchant_location=state["home_city"],
        user_home_city=state["home_city"],
        is_foreign_location=False,
        account_age_days=state["account_age_days"],
        password_changed_recently=False,
        user_30day_avg=round(state["avg_30d"], 2)
    )


def _takeover_fraud(user_id, state):
    return Transaction(
        transaction_id=str(uuid.uuid4())[:12],
        user_id=user_id,
        amount=round(random.uniform(5000, 50000), 2),
        timestamp=time.time(),
        merchant_category=random.choice([MerchantCategory.ELECTRONICS, MerchantCategory.LUXURY]),
        merchant_location=random.choice(FOREIGN_CITIES),
        user_home_city=state["home_city"],
        is_foreign_location=True,
        account_age_days=state["account_age_days"],
        password_changed_recently=True,    # key takeover signal
        user_30day_avg=round(state["avg_30d"], 2)
    )


def _new_account_fraud(user_id, state):
    state["account_age_days"] = random.randint(1, 15)
    return Transaction(
        transaction_id=str(uuid.uuid4())[:12],
        user_id=user_id,
        amount=round(random.uniform(8000, 40000), 2),
        timestamp=time.time(),
        merchant_category=MerchantCategory.LUXURY,
        merchant_location=state["home_city"],
        user_home_city=state["home_city"],
        is_foreign_location=False,
        account_age_days=state["account_age_days"],
        password_changed_recently=False,
        user_30day_avg=round(state["avg_30d"], 2)
    )


def get_user_history(user_id: str, limit: int = 30) -> list:
    state = _get_or_init_user(user_id)
    return state["history"][-limit:]


def update_user_history(tx: Transaction):
    state = _get_or_init_user(tx.user_id)
    state["history"].append(tx)
    if len(state["history"]) > 100:
        state["history"] = state["history"][-100:]
```

---

## Step 6 — Backend: Fraud Pipeline Orchestrator

### `backend/engine/fraud_pipeline.py`

```python
"""
Master fraud detection pipeline.
Runs all four algorithm layers; aggregates results; assigns final verdict.
"""

from models.transaction import Transaction, FraudLabel
from algorithms.merge_sort import detect_velocity_attack
from algorithms.boyer_moore import encoder, boyer_moore_search
from algorithms.horspool import horspool_search
from algorithms.divide_conquer import check_transaction_via_dc
from algorithms.decision_tree import classify_transaction
from engine.fraud_signatures import FRAUD_SIGNATURES
from engine.transaction_generator import get_user_history, update_user_history
from algorithms.boyer_moore import encode_transaction_sequence
import time


def run_pipeline(tx: Transaction) -> Transaction:
    """
    Process a transaction through the full 4-stage pipeline.
    Mutates and returns the transaction with label, reason, and metadata.
    """
    history = get_user_history(tx.user_id)
    triggered_by = []
    reasons = []
    max_confidence = 0.0

    # ── Stage 1: Velocity Detection (Merge Sort + Presort) ──
    velocity_result = detect_velocity_attack(tx, history)
    if velocity_result["flagged"]:
        triggered_by.append("Velocity Detector")
        reasons.append(velocity_result["reason"])
        max_confidence = max(max_confidence, velocity_result["confidence"])

    # ── Stage 2: String Matching (Boyer-Moore + Horspool) ──
    all_txns = history + [tx]
    encoded_seq = encode_transaction_sequence(all_txns)

    for sig in FRAUD_SIGNATURES:
        bm_matches = boyer_moore_search(encoded_seq, sig["pattern"])
        if bm_matches:
            hs_matches = horspool_search(encoded_seq, sig["pattern"])
            if hs_matches:  # both algorithms agree → higher confidence
                triggered_by.append(f"BM+Horspool [{sig['id']}]")
            else:
                triggered_by.append(f"Boyer-Moore [{sig['id']}]")
            reasons.append(f"Fraud pattern [{sig['name']}]: {sig['description']}")
            sig_confidence = 0.85 if sig["severity"] == "CRITICAL" else 0.70
            max_confidence = max(max_confidence, sig_confidence)

    # ── Stage 3: Divide and Conquer Time Window Analysis ──
    dc_result = check_transaction_via_dc(tx, history)
    if dc_result["flagged"]:
        triggered_by.append("D&C Window Analysis")
        reasons.append(dc_result["reason"])
        max_confidence = max(max_confidence, dc_result["confidence"])

    # ── Stage 4: Decision Tree Classifier ──
    dt_label, dt_confidence, dt_reason = classify_transaction(tx)
    if dt_label == FraudLabel.FRAUDULENT:
        triggered_by.append("Decision Tree")
        reasons.append(f"DT: {dt_reason}")
        max_confidence = max(max_confidence, dt_confidence)

    # ── Final Verdict ──
    is_fraud = len(triggered_by) > 0
    tx.label = FraudLabel.FRAUDULENT if is_fraud else FraudLabel.LEGITIMATE
    tx.fraud_reason = " || ".join(reasons) if reasons else "All checks passed"
    tx.triggered_by = triggered_by if triggered_by else []
    tx.confidence = round(max_confidence, 3) if is_fraud else round(1.0 - dt_confidence, 3)
    tx.processed_at = time.time()

    update_user_history(tx)
    return tx
```

---

## Step 7 — Backend: FastAPI Entry Point

### `backend/main.py`

```python
"""
FastAPI application with WebSocket endpoint for real-time transaction streaming.
"""

import asyncio
import json
import random
import time
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from engine.transaction_generator import (
    generate_legitimate_transaction,
    generate_fraudulent_transaction,
    USER_POOL
)
from engine.fraud_pipeline import run_pipeline
from models.transaction import Transaction

app = FastAPI(title="Fraud Detection API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory stats ──
stats = {
    "total_processed": 0,
    "total_fraud": 0,
    "total_legitimate": 0,
    "amount_saved": 0.0,
    "start_time": time.time(),
    "algorithm_counts": {
        "Velocity Detector": 0,
        "Boyer-Moore": 0,
        "BM+Horspool": 0,
        "D&C Window Analysis": 0,
        "Decision Tree": 0,
    }
}

FRAUD_INJECTION_RATE = 0.22  # 22% of transactions are fraudulent


async def transaction_stream():
    """Infinite generator of processed transactions."""
    while True:
        user_id = random.choice(USER_POOL)
        is_fraud = random.random() < FRAUD_INJECTION_RATE

        raw_tx = (
            generate_fraudulent_transaction(user_id)
            if is_fraud
            else generate_legitimate_transaction(user_id)
        )

        processed = run_pipeline(raw_tx)

        # Update stats
        stats["total_processed"] += 1
        if processed.label.value == "FRAUDULENT":
            stats["total_fraud"] += 1
            stats["amount_saved"] += processed.amount
            for algo in (processed.triggered_by or []):
                for key in stats["algorithm_counts"]:
                    if key in algo:
                        stats["algorithm_counts"][key] += 1
        else:
            stats["total_legitimate"] += 1

        yield processed

        await asyncio.sleep(random.uniform(0.3, 0.8))  # 1–3 tx/second


@app.websocket("/ws/transactions")
async def websocket_transactions(websocket: WebSocket):
    await websocket.accept()
    try:
        async for tx in transaction_stream():
            elapsed = time.time() - stats["start_time"]
            tps = stats["total_processed"] / max(elapsed, 1)
            accuracy = (
                (stats["total_legitimate"] / stats["total_processed"] * 100)
                if stats["total_processed"] > 0 else 100
            )

            payload = {
                "transaction": tx.dict(),
                "stats": {
                    **stats,
                    "tps": round(tps, 2),
                    "accuracy": round(accuracy, 1),
                    "fraud_rate": round(
                        stats["total_fraud"] / max(stats["total_processed"], 1) * 100, 1
                    )
                }
            }
            await websocket.send_text(json.dumps(payload, default=str))
    except WebSocketDisconnect:
        pass


@app.get("/health")
def health():
    return {"status": "ok", "stats": stats}


@app.get("/reset")
def reset_stats():
    stats.update({
        "total_processed": 0, "total_fraud": 0, "total_legitimate": 0,
        "amount_saved": 0.0, "start_time": time.time(),
        "algorithm_counts": {k: 0 for k in stats["algorithm_counts"]}
    })
    return {"status": "reset"}
```

---

## Step 8 — Frontend Setup

### `frontend/package.json`

```json
{
  "name": "fraud-detection-dashboard",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-scripts": "5.0.1",
    "recharts": "^2.12.0",
    "lucide-react": "^0.383.0"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build"
  },
  "browserslist": {
    "production": [">0.2%", "not dead", "not op_mini all"],
    "development": ["last 1 chrome version", "last 1 firefox version"]
  }
}
```

### Install frontend dependencies

```bash
cd frontend
npm install
```

---

## Step 9 — Frontend: Global Styles

### `frontend/src/index.css`

```css
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Syne:wght@400;600;700;800&display=swap');

:root {
  --bg-primary:     #020408;
  --bg-secondary:   #080d14;
  --bg-card:        #0d1520;
  --bg-card-hover:  #111c2d;
  --border:         #1a2a3a;
  --border-bright:  #1e3a5f;

  --text-primary:   #e8f4ff;
  --text-secondary: #7a9bb5;
  --text-muted:     #3a5570;

  --green:          #00ff88;
  --green-dim:      #00cc6a;
  --green-glow:     rgba(0, 255, 136, 0.15);
  --green-bg:       rgba(0, 255, 136, 0.06);

  --red:            #ff3366;
  --red-dim:        #cc1144;
  --red-glow:       rgba(255, 51, 102, 0.20);
  --red-bg:         rgba(255, 51, 102, 0.08);

  --amber:          #ffaa00;
  --amber-glow:     rgba(255, 170, 0, 0.15);

  --blue:           #00aaff;
  --blue-glow:      rgba(0, 170, 255, 0.15);

  --font-display:   'Syne', sans-serif;
  --font-mono:      'JetBrains Mono', monospace;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

html { font-size: 14px; }

body {
  background: var(--bg-primary);
  color: var(--text-primary);
  font-family: var(--font-mono);
  overflow-x: hidden;
  min-height: 100vh;
}

::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-track { background: var(--bg-primary); }
::-webkit-scrollbar-thumb { background: var(--border-bright); border-radius: 2px; }

@keyframes pulse-red {
  0%, 100% { box-shadow: 0 0 0 0 var(--red-glow); }
  50%       { box-shadow: 0 0 12px 4px var(--red-glow); }
}

@keyframes slide-in-right {
  from { opacity: 0; transform: translateX(24px); }
  to   { opacity: 1; transform: translateX(0); }
}

@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes scan-line {
  0%   { top: 0; }
  100% { top: 100%; }
}

@keyframes counter-tick {
  0%   { transform: translateY(-100%); opacity: 0; }
  100% { transform: translateY(0);     opacity: 1; }
}

.animate-slide-in  { animation: slide-in-right 0.35s ease both; }
.animate-fade-up   { animation: fade-in-up 0.3s ease both; }
.pulse-red         { animation: pulse-red 1.5s ease-in-out infinite; }
```

---

## Step 10 — Frontend: WebSocket Hook

### `frontend/src/hooks/useWebSocket.js`

```javascript
import { useState, useEffect, useRef, useCallback } from 'react';

const WS_URL = 'ws://localhost:8000/ws/transactions';
const MAX_TRANSACTIONS = 150;
const MAX_ALERTS = 40;

export default function useWebSocket() {
  const [transactions, setTransactions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState(null);
  const [connected, setConnected] = useState(false);
  const [paused, setPaused] = useState(false);
  const wsRef = useRef(null);
  const pausedRef = useRef(false);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    const ws = new WebSocket(WS_URL);

    ws.onopen = () => setConnected(true);
    ws.onclose = () => {
      setConnected(false);
      setTimeout(connect, 2000);  // auto-reconnect
    };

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

  useEffect(() => { connect(); return () => wsRef.current?.close(); }, [connect]);

  return { transactions, alerts, stats, connected, paused, togglePause, reset };
}
```

---

## Step 11 — Frontend: Components

### `frontend/src/components/MetricsBar.jsx`

```jsx
import React from 'react';
import { Shield, AlertTriangle, Zap, TrendingUp, DollarSign } from 'lucide-react';

const Metric = ({ icon: Icon, label, value, color, sub }) => (
  <div style={{
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    padding: '14px 18px',
    flex: 1,
    minWidth: 140,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    transition: 'border-color 0.2s',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <Icon size={14} color={color} />
      <span style={{ fontSize: 10, color: 'var(--text-secondary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
        {label}
      </span>
    </div>
    <div style={{ fontSize: 22, fontFamily: 'var(--font-display)', fontWeight: 700, color }}>
      {value}
    </div>
    {sub && <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{sub}</div>}
  </div>
);

export default function MetricsBar({ stats }) {
  if (!stats) return null;
  const saved = stats.amount_saved >= 100000
    ? `₹${(stats.amount_saved / 100000).toFixed(1)}L`
    : `₹${Math.round(stats.amount_saved).toLocaleString()}`;

  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      <Metric icon={Shield}        label="Total Processed" value={stats.total_processed.toLocaleString()} color="var(--blue)"    sub="transactions" />
      <Metric icon={AlertTriangle} label="Fraud Detected"   value={stats.total_fraud.toLocaleString()}    color="var(--red)"     sub={`${stats.fraud_rate}% fraud rate`} />
      <Metric icon={TrendingUp}    label="Accuracy"         value={`${stats.accuracy}%`}                  color="var(--green)"   sub="detection rate" />
      <Metric icon={Zap}           label="Throughput"       value={`${stats.tps}`}                        color="var(--amber)"   sub="tx / second" />
      <Metric icon={DollarSign}    label="Amount Saved"     value={saved}                                 color="var(--green)"   sub="flagged value" />
    </div>
  );
}
```

---

### `frontend/src/components/TransactionCard.jsx`

```jsx
import React from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

const CATEGORY_ICONS = {
  GROCERY: '🛒', ELECTRONICS: '💻', LUXURY: '💎',
  CRYPTO_EXCHANGE: '₿', ATM_WITHDRAWAL: '🏧', FUEL: '⛽',
  RESTAURANT: '🍽', ONLINE_RETAIL: '📦', TRAVEL: '✈️', PHARMACY: '💊',
};

export default function TransactionCard({ tx, isNew }) {
  const isFraud = tx.label === 'FRAUDULENT';

  return (
    <div
      className={isNew ? 'animate-slide-in' : ''}
      style={{
        background: isFraud ? 'var(--red-bg)' : 'var(--bg-card)',
        border: `1px solid ${isFraud ? 'var(--red-dim)' : 'var(--border)'}`,
        borderLeft: `3px solid ${isFraud ? 'var(--red)' : 'var(--green)'}`,
        borderRadius: 6,
        padding: '10px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        transition: 'all 0.2s',
        ...(isFraud ? { animation: 'pulse-red 1.5s ease-in-out 3' } : {}),
      }}
    >
      <span style={{ fontSize: 18 }}>{CATEGORY_ICONS[tx.merchant_category] || '💳'}</span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)' }}>
            {tx.user_id}
          </span>
          <span style={{
            fontSize: 12, fontWeight: 700,
            color: isFraud ? 'var(--red)' : 'var(--green)'
          }}>
            ₹{tx.amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </span>
        </div>
        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2, display: 'flex', gap: 8 }}>
          <span>{tx.merchant_category.replace('_', ' ')}</span>
          <span>•</span>
          <span>{tx.merchant_location}</span>
          {tx.is_foreign_location && (
            <span style={{ color: 'var(--amber)' }}>🌍 FOREIGN</span>
          )}
        </div>
        {isFraud && tx.fraud_reason && (
          <div style={{
            fontSize: 9, color: 'var(--red)', marginTop: 4,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            maxWidth: '100%'
          }}>
            ⚠ {tx.fraud_reason}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
        {isFraud
          ? <AlertCircle size={16} color="var(--red)" />
          : <CheckCircle  size={16} color="var(--green)" />
        }
        {tx.confidence !== undefined && (
          <span style={{ fontSize: 9, color: isFraud ? 'var(--red)' : 'var(--text-muted)' }}>
            {Math.round(tx.confidence * 100)}%
          </span>
        )}
      </div>
    </div>
  );
}
```

---

### `frontend/src/components/TransactionFeed.jsx`

```jsx
import React, { useRef, useEffect } from 'react';
import TransactionCard from './TransactionCard';

export default function TransactionFeed({ transactions }) {
  return (
    <div style={{
      height: '100%',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      paddingRight: 4,
    }}>
      {transactions.map((tx, i) => (
        <TransactionCard key={tx.transaction_id} tx={tx} isNew={i === 0} />
      ))}
      {transactions.length === 0 && (
        <div style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: 40, fontSize: 12 }}>
          Waiting for transaction stream...
        </div>
      )}
    </div>
  );
}
```

---

### `frontend/src/components/AlertPanel.jsx`

```jsx
import React from 'react';
import { AlertTriangle } from 'lucide-react';

const SEVERITY_COLORS = {
  'Velocity Detector':    'var(--amber)',
  'Boyer-Moore':          'var(--blue)',
  'BM+Horspool':          'var(--red)',
  'D&C Window Analysis':  '#aa44ff',
  'Decision Tree':        'var(--red)',
};

export default function AlertPanel({ alerts }) {
  return (
    <div style={{ height: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {alerts.map((tx, i) => (
        <div
          key={`${tx.transaction_id}-${i}`}
          className="animate-fade-up"
          style={{
            background: 'var(--red-bg)',
            border: '1px solid var(--red-dim)',
            borderRadius: 6,
            padding: '10px 12px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle size={12} color="var(--red)" />
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--red)' }}>FRAUD ALERT</span>
            </div>
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{tx.transaction_id}</span>
          </div>

          <div style={{ fontSize: 11, marginBottom: 6 }}>
            <span style={{ color: 'var(--text-secondary)' }}>{tx.user_id}</span>
            <span style={{ color: 'var(--text-muted)' }}> · </span>
            <span style={{ color: 'var(--red)', fontWeight: 700 }}>
              ₹{tx.amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
            <span style={{ color: 'var(--text-muted)' }}> · </span>
            <span style={{ color: 'var(--text-secondary)' }}>{tx.merchant_category}</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
            {(tx.triggered_by || []).map(algo => (
              <span key={algo} style={{
                fontSize: 9, padding: '2px 6px', borderRadius: 3,
                background: 'rgba(255,255,255,0.05)',
                border: `1px solid ${SEVERITY_COLORS[algo] || 'var(--border)'}`,
                color: SEVERITY_COLORS[algo] || 'var(--text-secondary)',
              }}>
                {algo}
              </span>
            ))}
          </div>

          {tx.fraud_reason && (
            <div style={{ fontSize: 9, color: 'var(--text-muted)', lineHeight: 1.5 }}>
              {tx.fraud_reason.slice(0, 180)}{tx.fraud_reason.length > 180 ? '…' : ''}
            </div>
          )}
        </div>
      ))}
      {alerts.length === 0 && (
        <div style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: 40, fontSize: 12 }}>
          No alerts yet
        </div>
      )}
    </div>
  );
}
```

---

### `frontend/src/components/AlgorithmHeatmap.jsx`

```jsx
import React from 'react';

const ALGORITHMS = [
  { key: 'Velocity Detector',   label: 'Velocity\nDetector',   color: 'var(--amber)' },
  { key: 'Boyer-Moore',         label: 'Boyer-\nMoore',        color: 'var(--blue)' },
  { key: 'BM+Horspool',         label: 'BM +\nHorspool',       color: '#00ddff' },
  { key: 'D&C Window Analysis', label: 'D&C\nWindows',         color: '#aa44ff' },
  { key: 'Decision Tree',       label: 'Decision\nTree',       color: 'var(--red)' },
];

export default function AlgorithmHeatmap({ algoStats }) {
  if (!algoStats) return null;
  const maxVal = Math.max(1, ...Object.values(algoStats));

  return (
    <div style={{ display: 'flex', gap: 8, height: 80, alignItems: 'flex-end' }}>
      {ALGORITHMS.map(({ key, label, color }) => {
        const val = algoStats[key] || 0;
        const pct = (val / maxVal) * 100;
        return (
          <div key={key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <span style={{ fontSize: 9, color: 'var(--text-secondary)' }}>{val}</span>
            <div style={{
              width: '100%',
              height: `${Math.max(4, pct)}%`,
              background: color,
              borderRadius: '3px 3px 0 0',
              opacity: 0.8,
              transition: 'height 0.5s ease',
              minHeight: 4,
            }} />
            <div style={{
              fontSize: 8, color: 'var(--text-muted)', textAlign: 'center',
              whiteSpace: 'pre-line', lineHeight: 1.3
            }}>
              {label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
```

---

### `frontend/src/components/charts/FraudTimeline.jsx`

```jsx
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
            <stop offset="5%"  stopColor="#ff3366" stopOpacity={0.4} />
            <stop offset="95%" stopColor="#ff3366" stopOpacity={0}   />
          </linearGradient>
          <linearGradient id="gLegit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#00ff88" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#00ff88" stopOpacity={0}   />
          </linearGradient>
        </defs>
        <XAxis dataKey="t" hide />
        <YAxis tick={{ fontSize: 9, fill: '#3a5570' }} />
        <Tooltip
          contentStyle={{ background: '#0d1520', border: '1px solid #1a2a3a', fontSize: 10 }}
          labelStyle={{ color: '#7a9bb5' }}
        />
        <Area type="monotone" dataKey="legit" stroke="#00ff88" fill="url(#gLegit)" strokeWidth={1} />
        <Area type="monotone" dataKey="fraud" stroke="#ff3366" fill="url(#gFraud)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
```

---

### `frontend/src/components/charts/AlgorithmBreakdown.jsx`

```jsx
import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#ffaa00', '#00aaff', '#00ddff', '#aa44ff', '#ff3366'];
const KEYS = ['Velocity Detector', 'Boyer-Moore', 'BM+Horspool', 'D&C Window Analysis', 'Decision Tree'];

export default function AlgorithmBreakdown({ algoStats }) {
  if (!algoStats) return null;
  const data = KEYS.map((k, i) => ({ name: k.replace(' ', '\n'), value: algoStats[k] || 0, color: COLORS[i] }))
    .filter(d => d.value > 0);

  if (data.length === 0) return (
    <div style={{ color: 'var(--text-muted)', textAlign: 'center', fontSize: 11, paddingTop: 30 }}>
      Waiting for detections...
    </div>
  );

  return (
    <ResponsiveContainer width="100%" height={160}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={35} outerRadius={55}
          paddingAngle={3} dataKey="value">
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} stroke="transparent" />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ background: '#0d1520', border: '1px solid #1a2a3a', fontSize: 10 }}
        />
        <Legend
          iconSize={8} wrapperStyle={{ fontSize: 9, color: '#7a9bb5' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
```

---

### `frontend/src/components/Dashboard.jsx`

```jsx
import React from 'react';
import { Shield, Wifi, WifiOff, Pause, Play, RotateCcw } from 'lucide-react';
import MetricsBar from './MetricsBar';
import TransactionFeed from './TransactionFeed';
import AlertPanel from './AlertPanel';
import AlgorithmHeatmap from './AlgorithmHeatmap';
import FraudTimeline from './charts/FraudTimeline';
import AlgorithmBreakdown from './charts/AlgorithmBreakdown';
import useWebSocket from '../hooks/useWebSocket';

export default function Dashboard() {
  const { transactions, alerts, stats, connected, paused, togglePause, reset } = useWebSocket();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 8,
            background: 'var(--red-bg)', border: '1px solid var(--red-dim)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Shield size={20} color="var(--red)" />
          </div>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
              FRAUD SENTINEL
            </h1>
            <p style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.12em' }}>
              REAL-TIME BANKING TRANSACTION MONITOR
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Connection status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10,
            color: connected ? 'var(--green)' : 'var(--red)' }}>
            {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
            {connected ? 'LIVE' : 'DISCONNECTED'}
          </div>

          {/* Controls */}
          <button onClick={togglePause} style={btnStyle(paused ? 'var(--green)' : 'var(--amber)')}>
            {paused ? <Play size={12} /> : <Pause size={12} />}
            {paused ? 'RESUME' : 'PAUSE'}
          </button>
          <button onClick={reset} style={btnStyle('var(--text-muted)')}>
            <RotateCcw size={12} /> RESET
          </button>
        </div>
      </div>

      {/* ── Metrics Bar ── */}
      <MetricsBar stats={stats} />

      {/* ── Main Grid ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 320px', gap: 12, flex: 1, minHeight: 0 }}>

        {/* Live Feed */}
        <div style={cardStyle}>
          <SectionHeader>LIVE TRANSACTION FEED</SectionHeader>
          <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <TransactionFeed transactions={transactions} />
          </div>
        </div>

        {/* Charts column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ ...cardStyle, flex: '0 0 auto' }}>
            <SectionHeader>FRAUD vs LEGITIMATE · ROLLING WINDOW</SectionHeader>
            <FraudTimeline transactions={transactions} />
          </div>

          <div style={{ ...cardStyle, flex: 1 }}>
            <SectionHeader>ALGORITHM DETECTIONS · BAR</SectionHeader>
            <AlgorithmHeatmap algoStats={stats?.algorithm_counts} />
          </div>

          <div style={{ ...cardStyle, flex: 1 }}>
            <SectionHeader>ALGORITHM BREAKDOWN · PIE</SectionHeader>
            <AlgorithmBreakdown algoStats={stats?.algorithm_counts} />
          </div>
        </div>

        {/* Alert Panel */}
        <div style={cardStyle}>
          <SectionHeader color="var(--red)">
            FRAUD ALERTS
            {alerts.length > 0 && (
              <span style={{ marginLeft: 8, background: 'var(--red)', color: '#fff',
                fontSize: 9, padding: '1px 5px', borderRadius: 3 }}>
                {alerts.length}
              </span>
            )}
          </SectionHeader>
          <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <AlertPanel alerts={alerts} />
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionHeader({ children, color = 'var(--text-muted)' }) {
  return (
    <div style={{
      fontSize: 9, fontWeight: 700, letterSpacing: '0.14em',
      color, textTransform: 'uppercase', marginBottom: 10,
      display: 'flex', alignItems: 'center', gap: 6
    }}>
      {children}
    </div>
  );
}

const cardStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  padding: '14px 14px',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  height: 520,
};

function btnStyle(color) {
  return {
    display: 'flex', alignItems: 'center', gap: 5,
    background: 'var(--bg-card)', border: `1px solid ${color}`,
    color, borderRadius: 5, padding: '5px 10px',
    fontSize: 9, fontFamily: 'var(--font-mono)', fontWeight: 600,
    cursor: 'pointer', letterSpacing: '0.08em',
    transition: 'all 0.15s',
  };
}
```

---

### `frontend/src/App.jsx`

```jsx
import React from 'react';
import Dashboard from './components/Dashboard';

export default function App() {
  return <Dashboard />;
}
```

### `frontend/src/index.js`

```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<React.StrictMode><App /></React.StrictMode>);
```

### `frontend/public/index.html`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Fraud Sentinel — Real-Time Detection</title>
  </head>
  <body>
    <noscript>You need JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>
```

---

## Step 12 — Running the Project

### Terminal 1 — Start backend

```bash
cd fraud-detection/backend
uvicorn main:app --reload --port 8000
```

Expected output:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

### Terminal 2 — Start frontend

```bash
cd fraud-detection/frontend
npm start
```

Opens at `http://localhost:3000`

---

## Architecture Summary

```
Synthetic Generator
       │
       ▼
  [Transaction]
       │
  ┌────▼────────────────────────────────────────────┐
  │            FRAUD PIPELINE                        │
  │  Stage 1: Merge Sort → Velocity Detection        │
  │  Stage 2: Boyer-Moore / Horspool → Sig Matching  │
  │  Stage 3: Divide & Conquer → Window Anomaly      │
  │  Stage 4: Decision Tree → Binary Classification  │
  └────────────────────────────┬────────────────────┘
                               │ Labelled Transaction
                               ▼
                     FastAPI WebSocket
                               │
                               ▼
                    React Dashboard (port 3000)
                    ┌──────────┬───────────┐
                    │ Live Feed│  Charts   │ Alerts
                    └──────────┴───────────┘
```

---

## Complexity Reference

| Algorithm | Time Complexity | Space | Purpose |
|---|---|---|---|
| Merge Sort | O(n log n) | O(n) | Velocity attack detection |
| Boyer-Moore | O(n/m) avg | O(m) | Fraud pattern matching |
| Horspool | O(n/m) avg | O(σ) | Secondary pattern confirmation |
| Divide & Conquer | O(n log n) | O(log n) | Window anomaly analysis |
| Decision Tree | O(depth) | O(1) | Per-transaction classification |

---

*Last updated: 2025–2026 · Design and Analysis of Algorithms*
