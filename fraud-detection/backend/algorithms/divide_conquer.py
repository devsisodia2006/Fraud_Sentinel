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
            reasons.append(f"High amount variance (\u03c3=\u20b9{std_dev:.0f})")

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
