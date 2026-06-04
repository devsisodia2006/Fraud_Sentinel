# Fraud Sentinel - Interactive UI Guide

## Quick Start for Your Teacher/Evaluator

### 🎯 What Makes This UI Interactive

This interface **requires user actions** to discover features rather than showing everything at once. This demonstrates:
- Thoughtful UX design
- Understanding of user engagement
- Educational interface design

---

## Top Navigation Bar Actions (Left to Right)

### 🔵 **ALGORITHMS** Button
- **What it does:** Opens Algorithm Explorer modal
- **Why:** Lets you learn detailed info about each of the 4 algorithms
- **What you see:**
  - Algorithm sidebar with all 4 options
  - Detailed panel showing:
    - Complexity analysis (time & space)
    - Key characteristics (numbered)
    - Pseudocode
    - Real-world fraud examples

### 💜 **COMPARE** Button  
- **What it does:** Opens Algorithm Comparison dashboard
- **Why:** Lets you compare algorithms side-by-side
- **What you see:**
  - Multi-select buttons for each algorithm
  - Comparison matrix showing:
    - Time/Space complexity
    - Detection type
    - False positive rates
    - Algorithm strengths

### 🟢 **SHOW METRICS** / **HIDE METRICS** Toggle
- **What it does:** Reveals/hides the statistics bar
- **Why:** Makes metrics discoverable (not forced on user)
- **What you see:**
  - Total Processed count
  - Fraud Detected count & rate
  - Accuracy %
  - Throughput (tx/sec)
  - Amount Saved (in ₹)

### ▶️ **START MONITORING** Button
- **What it does:** Begins live transaction streaming
- **Why:** Creates real data to analyze
- **Result:** Dashboard populates with live feed, charts, and alerts

### ⏸️ **PAUSE / RESUME** (when streaming)
- **What it does:** Temporarily stops transaction stream
- **Why:** Gives you time to analyze current data

### ⏹️ **STOP** (when streaming)
- **What it does:** Ends current monitoring session
- **Result:** Clears all transactions, ready for fresh start

### 🔄 **RESET**
- **What it does:** Returns to initial empty state
- **Why:** Start a new session from scratch

### 💜 **CUSTOM TX**
- **What it does:** Opens form to submit your own transaction
- **Why:** Test specific scenarios with custom parameters

---

## Main Dashboard Areas

### 📊 LIVE TRANSACTION FEED (Left Column)
- **Shows:** Real-time transactions as they arrive
- **Interaction:** Click any card to inspect
- **Details visible:**
  - User ID
  - Amount (₹)
  - Merchant category
  - Location
  - Fraud/Legitimate badge
  - Confidence %

### 📈 CHARTS (Middle Column)
Three visualization layers:
1. **Fraud vs Legitimate Timeline**
   - Rolling window of last 50 transactions
   - Visual breakdown of fraud ratio

2. **Algorithm Detections Bar Chart**
   - Shows which algorithms are catching fraud
   - Helps visualize algorithm effectiveness

3. **Algorithm Breakdown Pie Chart**
   - Percentage distribution of detections
   - Which algorithm is most active

### 🚨 FRAUD ALERTS (Right Column)
- **Shows:** All flagged transactions
- **Interaction:** Click any alert to see:
  - Which algorithms triggered it
  - Full pipeline breakdown
  - Fraud reason explanation

---

## Custom Transaction Testing

### How to Use:
1. Click **CUSTOM TX** in header
2. Fill in form:
   - **Amount (₹)** - Transaction value
   - **User 30-Day Avg (₹)** - Historical baseline
   - **Account Age (days)** - How long account exists
   - **Merchant Category** - Type of merchant
   - **Merchant Location** - Where transaction occurred
   - **Home City** - User's home city
   - **Flags:** Password changed recently? Foreign location?

3. Click **RUN PIPELINE →**

4. See results:
   - **Verdict:** FRAUDULENT or LEGITIMATE
   - **Confidence:** % certainty
   - **Triggered By:** Which algorithms flagged it
   - **Fraud Reason:** Explanation of why

### Why This Matters:
- Tests individual algorithm behavior
- Demonstrates pipeline logic
- Shows real decision-making

---

## Transaction Inspection (Deep Dive)

### How to Access:
Click any **transaction card** in the feed OR any **alert** in the alerts panel

### What You See:
A full-screen drawer showing:

**Stage 1: Merge Sort — Velocity Detection**
- Time Complexity: O(n log n)
- Status: ✅ Clear or 🚨 Flagged
- Reason: If flagged, shows the velocity spike explanation

**Stage 2: Boyer-Moore + Horspool — Signature Match**
- Time Complexity: O(n/m) avg
- Status: ✅ Clear or 🚨 Flagged
- Reason: Which pattern was matched

**Stage 3: Divide & Conquer — Window Anomaly**
- Time Complexity: O(n log n)
- Status: ✅ Clear or 🚨 Flagged
- Reason: What anomaly was detected

**Stage 4: Decision Tree — Binary Classifier**
- Time Complexity: O(depth)
- Status: ✅ Clear or 🚨 Flagged
- Reason: Which rule violated

### Why This Matters:
- Shows exact algorithm execution path
- Demonstrates how ensemble works
- Explains fraud detection logic

---

## Initialization Sequence

### What Happens:
1. System boots all 5 modules (left panel)
2. System log displays in real-time (right panel)
3. Each module initializes with animation

### Interactive Element:
**Click any completed module** to see:
- Algorithm complexity
- Implementation detail

### Examples:
```
✓ Merge Sort Engine  
  Complexity: O(n log n)
  Detects rapid-fire micro-transactions within 60-second windows

✓ Boyer-Moore Matcher
  Complexity: O(n/m) avg
  Searches for 6 known fraud patterns using bad-character heuristic
```

### Why This Matters:
- Educational from the very start
- Shows you understand algorithm implementation
- Makes boot-up process meaningful

---

## Landing Screen Preview

### What You See:
- **4 Algorithm Cards** showing:
  - Algorithm name
  - Complexity notation
  - Subtitle/purpose
  - Brief description

- **Feature Preview Box** highlighting:
  - Algorithm Explorer
  - Algorithm Comparison
  - Hidden Metrics
  - Transaction Drill-Down

- **INITIALIZE SYSTEM** button to begin

### Why This Matters:
- Sets expectations for interactive experience
- Previews learning features upfront
- Professional welcome experience

---

## Key Insights for Your Evaluator

### This UI Design Shows:

| Aspect | Evidence |
|--------|----------|
| **Algorithm Knowledge** | Detailed complexity analysis in Explorer |
| **System Design** | Multi-component architecture, modal system |
| **UX Thinking** | Hidden metrics, expandable sections |
| **Educational Focus** | Learning integrated into exploration |
| **Engineering Quality** | Smooth animations, responsive interactions |
| **Critical Analysis** | Comparison matrix showing trade-offs |

---

## Pro Tips for Presentation

### Start With:
1. **Algorithm Explorer** - Show Merge Sort's O(n log n) explanation
2. **Click a Module** - Show expandable details in Init Sequence
3. **Start Monitoring** - Generate live data

### Then Show:
1. **Algorithm Comparison** - Multi-select 2-3 algorithms
2. **Custom Transaction** - Submit a test case
3. **Click Transaction** - Show full pipeline breakdown

### Highlight:
- How interactive = more engaging learning
- How exploration = deeper understanding
- How comparison = critical thinking

---

## Frequently Asked Questions

**Q: Why don't I see metrics automatically?**  
A: By design! Users must click "SHOW METRICS" to discover stats. This makes data meaningful.

**Q: Why do I need to click START MONITORING?**  
A: Requires user intent. Emphasizes that monitoring is an active choice.

**Q: Can I skip Algorithm Explorer?**  
A: Yes, but your teacher will notice if you don't explore it! It's where the algorithm knowledge is.

**Q: What's the best transaction to test?**  
A: Try amount = 5000, user avg = 500, foreign location, new account. Watches all algorithms trigger.

**Q: How do I know if it worked?**  
A: If you see "🚨 FRAUDULENT" with algorithm badges, the pipeline worked!

---

## What Your Teacher Will Be Looking For

✅ Do you understand each algorithm's complexity?  
✅ Can you explain the real-world fraud scenario?  
✅ Do you know when each algorithm is best?  
✅ Can you compare trade-offs between algorithms?  
✅ Does the UI guide users to explore?  
✅ Is the system architecturally sound?  

This interactive design helps answer all of those!

---

Good luck with your presentation! 🎓✨
