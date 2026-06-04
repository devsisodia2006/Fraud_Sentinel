"""
Master fraud detection pipeline.
Runs all four algorithm layers; aggregates results; assigns final verdict.
"""

from models.transaction import Transaction, FraudLabel
from algorithms.merge_sort import detect_velocity_attack
from algorithms.boyer_moore import encode_transaction_sequence, boyer_moore_search
from algorithms.horspool import horspool_search
from algorithms.divide_conquer import check_transaction_via_dc
from algorithms.decision_tree import classify_transaction
from engine.fraud_signatures import FRAUD_SIGNATURES
from engine.transaction_generator import get_user_history, update_user_history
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
