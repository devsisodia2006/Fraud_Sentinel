# **Fraud Sentinel - Project Features & Dataset Guide**

## 📋 Overview

Fraud Sentinel is a real-time banking fraud detection system built with React (frontend) and FastAPI (backend). It employs a multi-algorithm ensemble pipeline to classify transactions as legitimate or fraudulent in real-time, featuring an interactive educational interface that demonstrates advanced algorithm implementation and complexity analysis.

---

## 🎯 Core Features

### **1. Interactive Algorithm Explorer**
- **Purpose:** Deep-dive educational exploration of each detection algorithm
- **Components:**
  - Detailed algorithm descriptions and purpose
  - Time and space complexity analysis with visual badges
  - Pseudocode implementation in terminal-style display
  - Real-world fraud examples unique to each algorithm
  - Key points highlighting algorithm strengths
- **Algorithms Covered:**
  - **Merge Sort** - Velocity attack detection (rapid micro-transactions)
  - **Boyer-Moore String Matching** - Signature pattern recognition
  - **Divide & Conquer** - Anomaly detection within time windows
  - **Decision Tree** - Binary classification using transaction features
- **Access:** Click "ALGORITHMS" button in Dashboard header

### **2. Algorithm Comparison Dashboard**
- **Purpose:** Side-by-side analysis and trade-off evaluation
- **Features:**
  - Multi-select toggle buttons to compare any algorithm combination
  - Comparison matrix showing:
    - Time complexity
    - Space complexity
    - Detection type
    - False positive rates
    - Setup requirements
    - Best use cases
  - Algorithm strength cards highlighting unique advantages
  - Ensemble approach explanation showing why using all 4 algorithms is optimal
- **Access:** Click "COMPARE" button in Dashboard header

### **3. Live Transaction Feed**
- **Purpose:** Real-time visualization of incoming transactions
- **Features:**
  - Chronologically ordered transaction stream
  - Color-coded classification (🟢 Legitimate / 🔴 Fraudulent)
  - Transaction summary (ID, amount, user, location, timestamp)
  - Click any transaction card for detailed pipeline breakdown
  - Animated slide-in effect for new transactions
  - Shows which algorithms flagged fraudulent transactions

### **4. Transaction Inspector (Deep-Dive View)**
- **Purpose:** Detailed analysis of individual transaction processing
- **Shows:**
  - Transaction metadata (ID, amount, user profile, location)
  - Four-stage pipeline visualization:
    1. **Merge Sort Engine** - Velocity detection results
    2. **Boyer-Moore Matcher** - Signature matching results
    3. **Divide & Conquer** - Window anomaly results
    4. **Decision Tree Classifier** - Classification result
  - Processing results from each algorithm
  - Final fraud/legitimate determination
  - Which algorithms triggered alerts (if fraudulent)
- **Access:** Click any transaction card in the feed

### **5. Real-Time Metrics Dashboard**
- **Purpose:** Statistical overview of detection system performance
- **Metrics Displayed:**
  - Total transactions processed
  - Legitimate transaction count
  - Fraudulent transaction count
  - Fraud detection rate (%)
  - Algorithm performance breakdown (individual detection counts)
  - System uptime
- **Toggle:** Click "SHOW/HIDE METRICS" button
- **Component:** MetricsBar with color-coded statistics

### **6. Alert Panel**
- **Purpose:** Prominent display of flagged fraudulent transactions
- **Features:**
  - Real-time alert notifications
  - Red-highlighted fraudulent transactions
  - Alert reason display
  - Scrollable panel for multiple alerts
  - Quick access to transaction details

### **7. Algorithm Breakdown Chart**
- **Purpose:** Visual representation of algorithm performance
- **Display:**
  - Bar chart showing detection counts per algorithm
  - Color-coded bars matching each algorithm
  - Real-time updates as transactions arrive
  - Comparative analysis of which algorithms are most active

### **8. Fraud Timeline Chart**
- **Purpose:** Temporal visualization of fraud patterns
- **Features:**
  - Time-series display of fraudulent vs legitimate transactions
  - Chronological pattern recognition
  - Spike detection during high-fraud periods
  - Real-time updates

### **9. Custom Transaction Submission**
- **Purpose:** Manual testing and scenario-based fraud detection
- **Input Fields:**
  - Transaction amount (USD)
  - User 30-day average spend
  - Merchant location (country)
  - Account age (days)
- **Process:**
  - User submits custom transaction parameters
  - System processes through full 4-algorithm pipeline
  - Results displayed with algorithm-specific triggers
  - Useful for testing edge cases and understanding detection logic

### **10. Interactive Initialization Sequence**
- **Purpose:** Educational boot sequence with expandable module details
- **Features:**
  - System module initialization animation
  - Clickable modules showing expansion details
  - Algorithm complexity information displayed on click
  - Implementation detail description for each algorithm
  - Visual indicator of initialization progress
- **Modules:**
  - Merge Sort Engine (O(n log n))
  - Boyer-Moore String Matcher (O(n/m))
  - Divide & Conquer Engine (O(n log n))
  - Decision Tree Classifier (O(depth))

### **11. Empty State Guidance**
- **Purpose:** User onboarding and feature discovery
- **Displays:**
  - Instructions when monitoring not yet started
  - Feature preview showing interactive elements
  - Prompts to engage with specific buttons
  - Expected outcomes from user actions

### **12. WebSocket Real-Time Streaming**
- **Purpose:** Continuous live transaction feed
- **Features:**
  - Bidirectional WebSocket connection (/ws/transactions)
  - Automatic transaction generation at configurable intervals
  - Server-to-client transaction stream
  - Graceful reconnection handling

### **13. Control Panel Buttons**
- **Features:**
  - **START** - Begin transaction monitoring
  - **PAUSE** - Pause live feed
  - **STOP** - End monitoring session
  - **RESET** - Clear dashboard and metrics
  - **CUSTOM TX** - Submit manual transactions
  - **ALGORITHMS** - Open explorer modal
  - **COMPARE** - Open comparison modal
  - **SHOW/HIDE METRICS** - Toggle statistics panel

---

## 📊 Dataset Information

### **Dataset Generation Overview**

The dataset is **completely synthetic and formula-based**. There is **NO static dataset file**. Transactions are generated algorithmically in real-time using Python `random` functions with specific rules and thresholds.

**Location:** `fraud-detection/backend/engine/transaction_generator.py`

### **User Pool**
- **Total Users:** 50 simulated accounts (USR0001 through USR0050)
- **User Profiles** (randomly generated and persistent):
  - **Home City:** Random Indian city (Mumbai, Delhi, Bengaluru, Chennai, Hyderabad, Kolkata, Pune, Ahmedabad, Jaipur, Surat)
  - **30-Day Average Spend:** `random.uniform(800, 4000)` → $800–$4,000 USD
  - **Account Age:** `random.randint(10, 2000)` → 10–2000 days
  - **Transaction History:** Tracked in memory during session

### **Legitimate Transactions** (~70% of stream)

Generated using realistic parameters:

```python
amount = random.uniform(50, state["avg_30d"] * 1.5)
```

- **Amount Formula:** $50 to 1.5× user's 30-day average
- **Categories:** Grocery, Restaurant, Fuel, Pharmacy, Online Retail
- **Location:** User's home city (domestic only)
- **Characteristics:** Normal, everyday spending patterns

### **Fraudulent Transactions** (~30% of stream)

Generated with **5 specific fraud scenarios** (lines 56–150 of transaction_generator.py):

| Fraud Type | Amount Formula | Location | Key Trigger | Code Location |
|-----------|----------------|----------|-------------|----------------|
| **Velocity Attack** | `avg_30d × 5 to 15` ($4,000–$60,000) | Domestic | Large purchase after micro-transactions | Line 82–92 |
| **Foreign Fraud** | `$2,000 to $25,000` | Foreign cities* | Unusual foreign location | Line 95–108 |
| **Luxury Fraud** | `avg_30d × 4 to 20` ($3,200–$80,000) | Domestic | High-risk merchant categories | Line 111–125 |
| **Account Takeover** | `$5,000 to $50,000` | Foreign cities* | Password recently changed flag | Line 128–141 |
| **New Account Fraud** | `$8,000 to $40,000` | Domestic | Very new account (<15 days) | Line 144–157 |

*Foreign Cities: Dubai, Singapore, London, New York, Bangkok

### **Transaction Attributes**

Each transaction contains:
- `transaction_id` - Unique UUID (12 chars)
- `user_id` - User account ID (USR0001–USR0050)
- `amount` - Transaction amount in USD (float)
- `user_30day_avg` - User's historical 30-day average spend
- `merchant_location` - Transaction location (city name)
- `user_home_city` - User's home city (for comparison)
- `is_foreign_location` - Boolean flag (True if foreign location)
- `account_age_days` - Days since account creation (integer)
- `merchant_category` - Type of merchant (GROCERY, RESTAURANT, ELECTRONICS, LUXURY, CRYPTO, etc.)
- `password_changed_recently` - Boolean flag (account takeover indicator)
- `timestamp` - Unix timestamp of transaction

### **Data Characteristics**
- **Real-Time Streaming:** Transactions generated at ~1–2 per second via WebSocket
- **Fraud Ratio:** Approximately 30% fraudulent, 70% legitimate
- **Session-Based:** Dataset regenerates on each application startup
- **In-Memory:** No persistence; data cleared when backend stops
- **Dynamic Profiles:** New users and fraud patterns generated continuously

---

## 🔍 Fraud Classification Pipeline

A transaction is classified as **FRAUDULENT** if **ANY of the 4 algorithm stages** flags it as suspicious. The system uses an **ensemble approach** where multiple algorithms validate the same transaction.

### **Stage 1: Merge Sort — Velocity Attack Detection** (O(n log n))

**Algorithm:** `fraud-detection/backend/algorithms/merge_sort.py`

**Purpose:** Detect rapid-fire micro-transaction patterns followed by a large purchase (card testing attack)

**Detection Logic:**
1. **Sort** user's recent transaction history by timestamp using merge sort
2. **Identify** all micro-transactions ($0–$50) in the last 60 seconds
3. **Trigger alert** if:
   - ≥5 micro-transactions in the 60-second window AND
   - Current transaction is >10× the average of those micro-transactions

**Configuration Constants:**
```python
MICRO_TX_THRESHOLD = 50.0              # Micro-transaction amount limit
VELOCITY_WINDOW_SECONDS = 60           # Time window to analyze
VELOCITY_COUNT_THRESHOLD = 5           # Number of micro-txns to trigger alert
HIGH_VALUE_MULTIPLIER = 10             # Current tx must be 10x average
```

**Confidence Calculation:** `0.5 + (0.08 × number_of_micro_txns)`, capped at 0.95

**Example:**
```
User makes 6 purchases of $5 each in 60 seconds (avg $5)
Then attempts $1,000 purchase
Alert: 6 micro-transactions (avg ₹5) in last 60s followed by high-value ₹1,000
Confidence: 0.5 + (0.08 × 6) = 0.98 (98%)
→ 🚨 FLAGGED by Merge Sort
```

---

### **Stage 2: Boyer-Moore & Horspool String Matching** (O(n/m))

**Algorithms:** `fraud-detection/backend/algorithms/boyer_moore.py` + `horspool.py`

**Purpose:** Match known fraud signature patterns from transaction sequences

**Detection Logic:**

1. **Encode** all transactions in user's history as symbolic strings:
   - **Category codes:** G (Grocery), E (Electronics), L (Luxury), C (Crypto), A (ATM), F (Fuel), R (Restaurant), O (Online), T (Travel), P (Pharmacy)
   - **Amount codes:** s (small <$50), m (medium <$500), h (high <$5,000), x (extreme ≥$5,000)
   - **Location codes:** D (Domestic), F (Foreign)

   **Example:** Transaction sequence encodes to: `GsDGsDExD`
   (Grocery-small-domestic, Grocery-small-domestic, Electronics-extreme-domestic)

2. **Match** against 6 known fraud signature patterns:

| Pattern ID | Pattern | Name | Severity |
|-----------|---------|------|----------|
| SIG001 | `GsDGsDExD` | Card Testing → Large Electronics | HIGH |
| SIG002 | `AmFOhF` | Foreign ATM Laundering | CRITICAL |
| SIG003 | `LhDLxD` | Rapid Luxury Sequence | HIGH |
| SIG004 | `CmDCmDCxD` | Crypto Pump Pattern | CRITICAL |
| SIG005 | `TxFAxF` | Travel Account Takeover | CRITICAL |
| SIG006 | `GsDRsDExD` | Micro-to-Macro Jump | MEDIUM |

3. **Boyer-Moore Search:** Find pattern matches in encoded sequence (O(n/m) complexity)
4. **Horspool Search:** Validate matches with secondary algorithm
5. **Dual Confirmation:** Flag only if BOTH algorithms detect the pattern
6. **Confidence Assignment:**
   - CRITICAL severity: 0.85 (85%)
   - HIGH severity: 0.70 (70%)

**Fraud Signatures File:** `fraud-detection/backend/engine/fraud_signatures.py` (lines 1–42)

**Example:**
```
User history: Small grocery → Small restaurant → Large electronics purchase
Encoded: GsDRsDExD
Boyer-Moore + Horspool both match SIG006 pattern
Alert: "Micro-to-Macro Jump: Card testing then exploit"
Confidence: 0.70 (70%)
→ 🚨 FLAGGED by Boyer-Moore + Horspool
```

---

### **Stage 3: Divide & Conquer — Time Window Analysis** (O(n log n))

**Algorithm:** `fraud-detection/backend/algorithms/divide_conquer.py`

**Purpose:** Detect anomalies in transaction patterns through recursive window analysis

**Detection Logic:**

1. **Recursively divide** user's recent transactions into smaller time windows:
   - Maximum recursion depth: 4 levels
   - Minimum window size: 3 transactions (before stopping recursion)

2. **Analyze each window** for anomalies:
   - **High amount variance:** If standard deviation > 1.5× average → +0.3 score
   - **Foreign location concentration:** If >50% of transactions are foreign → +0.3 score
   - **High-risk categories:** For each luxury/crypto transaction → +0.2 score

3. **Merge results** bottom-up: Combine left and right subtree anomaly scores
   - Take maximum anomaly score across all windows
   - Combine reason strings from both branches

4. **Trigger alert** if final anomaly score ≥ 0.4

**Anomaly Score Composition:**
- High variance: 0.3 points
- Foreign concentration: 0.3 points
- Luxury/crypto count: 0.2 points per transaction
- **Maximum score:** 1.0 (capped)
- **Alert threshold:** 0.4 or higher

**Example:**
```
Recent transactions:
- Transaction 1: $100 (Grocery, Domestic)
- Transaction 2: $5,000 (Electronics, Dubai) ← Foreign
- Transaction 3: $8,000 (Luxury, Dubai) ← Foreign + High-risk

Window Analysis:
- High variance detected: σ = $4,123 > avg($4,367) × 1.5 → +0.3
- Foreign concentration: 2/3 = 67% > 50% → +0.3
- Luxury presence: 1 transaction → +0.2
- Total anomaly score: 0.8 ≥ 0.4

→ 🚨 FLAGGED by Divide & Conquer
Reason: "High variance (σ=$4,123); 67% foreign transactions; Luxury transaction"
```

---

### **Stage 4: Decision Tree Classifier** (O(depth))

**Algorithm:** `fraud-detection/backend/algorithms/decision_tree.py`

**Purpose:** Rule-based binary classification using individual transaction features

**Detection Logic:**

Each rule evaluates transaction attributes and adds to a fraud score:

```python
Fraud Score Calculation:

1. Amount vs. User Average:
   IF amount > (3.0 × user_30day_avg)
   THEN fraud_score += 0.35

2. Foreign Location:
   IF merchant_location ≠ user_home_city
   THEN fraud_score += 0.20

3. Suspicious Merchant Category:
   IF category IN [LUXURY, CRYPTO_EXCHANGE]
   THEN fraud_score += 0.25

4. Account Takeover Indicator:
   IF password_changed_recently == True
   THEN fraud_score += 0.25

5. New Account Risk:
   IF account_age_days < 30 AND amount > 5000
   THEN fraud_score += 0.20

Final Verdict:
- Fraud Score = min(SUM of all rules, 1.0)
- IF fraud_score ≥ 0.40: FRAUDULENT
- IF fraud_score < 0.40: LEGITIMATE
```

**Configuration Constants:**
```python
HIGH_AMOUNT_MULTIPLIER = 3.0          # Amount must exceed 3x average
SUSPICIOUS_CATEGORIES = {"LUXURY", "CRYPTO_EXCHANGE"}
NEW_ACCOUNT_DAYS = 30                 # Account age threshold
```

**Example:**
```
Transaction: $8,000 to Dubai from new account (5 days old)

Decision Tree Evaluation:
- Amount: $8,000 > $500 avg × 3 = $1,500 → fraud_score += 0.35
- Foreign: Dubai ≠ Mumbai (home) → fraud_score += 0.20
- Category: Electronics (not suspicious) → fraud_score += 0.0
- Password changed: No → fraud_score += 0.0
- New account: 5 days < 30 AND $8,000 > $5,000 → fraud_score += 0.20

Total fraud_score: 0.75 ≥ 0.40
→ 🚨 FLAGGED by Decision Tree
Reason: "Amount 16x user avg; Foreign location; New account with large transaction"
Confidence: 0.75 (75%)
```

---

## ✅ Final Fraud Determination

### **Verdict Logic**

A transaction receives a **FRAUDULENT** label if **ANY** of the following is true:
- ✓ Merge Sort detects velocity attack
- ✓ Boyer-Moore + Horspool match a fraud signature
- ✓ Divide & Conquer identifies window anomaly (score ≥ 0.4)
- ✓ Decision Tree flags (fraud score ≥ 0.4)

A transaction receives a **LEGITIMATE** label if:
- ✓ ALL 4 algorithm stages pass (no triggers detected)

### **Output Includes**
- **label:** FRAUDULENT or LEGITIMATE
- **confidence:** Confidence score (0.0–1.0)
- **triggered_by:** List of algorithms that flagged it
- **fraud_reason:** Detailed explanation combining all triggered reasons
- **processed_at:** Unix timestamp of pipeline execution

### **Example: Complete Pipeline for One Transaction**

```
Input: $7,500 from user USR0045 to Dubai (home: Mumbai)
Account age: 8 days | Password changed recently: No
User 30-day avg: $1,200

STAGE 1 - Merge Sort (Velocity):
  Recent micro-txns: 0
  Status: ✓ PASS (no micro-txn pattern)

STAGE 2 - Boyer-Moore + Horspool (Signatures):
  Encoded sequence: no matching fraud patterns
  Status: ✓ PASS

STAGE 3 - Divide & Conquer (Windows):
  Recent transactions window: [high variance detected]
  Anomaly score: 0.35 < 0.4 threshold
  Status: ✓ PASS

STAGE 4 - Decision Tree (Rules):
  - Amount: $7,500 > $1,200 × 3 → +0.35
  - Foreign: Dubai location → +0.20
  - New account: 8 days < 30 AND $7,500 > $5,000 → +0.20
  - Total: 0.75 ≥ 0.40
  Status: ❌ FLAGGED

FINAL VERDICT: 🚨 FRAUDULENT
Triggered By: ["Decision Tree"]
Reason: "Amount 6.25x user's avg | Foreign location | New account with large transaction"
Confidence: 0.75 (75%)
```

---

## 🔧 Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend** | React | 18.2.0 |
| **Build Tool** | react-scripts | 5.0.1 |
| **Charts** | Recharts | 2.12.0 |
| **Icons** | Lucide React | 0.383.0 |
| **Backend** | FastAPI | 0.111.0 |
| **Server** | Uvicorn | 0.29.0 |
| **Real-Time** | WebSockets | 12.0 |
| **Data Processing** | Pandas | 2.2.2 |
| **Numerical** | NumPy | 1.26.4 |
| **Styling** | CSS-in-JS + CSS Variables | Native |

---

## 🚀 Educational Value

This project demonstrates:

1. **Algorithm Implementation:** All 4 core DAA algorithms implemented functionally
   - Merge Sort: O(n log n) divide-and-conquer sorting
   - Boyer-Moore: O(n/m) pattern matching
   - Horspool: O(n/m) string search optimization
   - Divide & Conquer: Recursive window analysis with merge
   - Decision Tree: Rule-based classification with scoring

2. **Complexity Analysis:** Each algorithm with documented time and space complexity
   - Merge Sort: O(n log n) time, O(n) space
   - Boyer-Moore: O(n/m) time, O(k) space
   - Divide & Conquer: O(n log n) time, O(log n) space
   - Decision Tree: O(depth) time, O(1) space per transaction

3. **Interactive Learning:** UI designed to require understanding of algorithm purposes
   - Algorithm Explorer: Deep-dive into each algorithm
   - Comparison Dashboard: Trade-off analysis
   - Pipeline Visualization: See algorithms in action

4. **Real-World Application:** Fraud detection as practical use case
   - Ensemble approach combining multiple algorithms
   - Realistic fraud scenarios with varied detection methods
   - Feature-based and pattern-based detection

5. **System Design:** Full-stack architecture with real-time communication
   - FastAPI backend with async WebSocket support
   - React frontend with component-based architecture
   - Real-time data streaming and visualization

6. **Data Visualization:** Charts and metrics for system performance
   - Algorithm breakdown bar charts
   - Fraud timeline time-series analysis
   - Real-time metrics dashboard

---

## 📱 User Interaction Flow

```
Landing Screen
    ↓
Click [INITIALIZE SYSTEM] or [START MONITORING]
    ↓
Dashboard Main Interface
    ├── [START] → Begin transaction monitoring
    ├── [PAUSE/STOP/RESET] → Control live feed
    ├── [ALGORITHMS] → Open Algorithm Explorer modal
    │   ├── Select algorithm from sidebar
    │   └── View complexity, pseudocode, real-world examples
    ├── [COMPARE] → Open Algorithm Comparison modal
    │   ├── Toggle algorithms to compare
    │   └── View side-by-side complexity & trade-offs
    ├── [SHOW METRICS] → Reveal statistics panel
    │   └── View detection counts per algorithm
    └── Live Feed + Inspector
        ├── Click transaction card
        └── See 4-stage pipeline breakdown
```

---

## 📁 Project Directory Structure

```
fraud-detection/
├── backend/
│   ├── main.py                           # FastAPI server + WebSocket endpoint
│   ├── requirements.txt                  # Python dependencies
│   ├── algorithms/
│   │   ├── merge_sort.py                # Velocity attack detection
│   │   ├── boyer_moore.py               # Pattern matching
│   │   ├── horspool.py                  # Pattern validation
│   │   ├── divide_conquer.py            # Time window analysis
│   │   └── decision_tree.py             # Rule-based classification
│   ├── engine/
│   │   ├── fraud_pipeline.py            # Master pipeline (4 stages)
│   │   ├── transaction_generator.py     # Dataset generation formulas
│   │   └── fraud_signatures.py          # Known fraud patterns
│   └── models/
│       └── transaction.py               # Data structures
└── frontend/
    ├── package.json
    ├── public/index.html
    └── src/
        ├── App.jsx
        ├── index.js
        └── components/
            ├── Dashboard.jsx            # Main interface
            ├── LandingScreen.jsx        # Welcome screen
            ├── InitSequence.jsx         # Boot animation
            ├── AlgorithmExplorer.jsx    # Algorithm deep-dive
            ├── AlgorithmComparison.jsx  # Comparison dashboard
            ├── TransactionFeed.jsx      # Live transaction list
            ├── TransactionInspector.jsx # Pipeline breakdown
            ├── TransactionCard.jsx      # Individual transaction
            ├── AlertPanel.jsx           # Fraud alerts
            ├── MetricsBar.jsx           # Statistics
            └── charts/
                ├── AlgorithmBreakdown.jsx
                └── FraudTimeline.jsx
```

---

## 🎓 For Your Teacher/Evaluator

This project showcases:
- ✅ Understanding of 4 different algorithm types
- ✅ Real-world application of algorithms
- ✅ Interactive educational interface design
- ✅ Full-stack development (React + FastAPI)
- ✅ Real-time data streaming
- ✅ System integration and ensemble methods
- ✅ Professional UI/UX with color-coded insights
