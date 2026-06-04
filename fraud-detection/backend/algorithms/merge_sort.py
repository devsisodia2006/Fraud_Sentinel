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
                f"(avg \u20b9{avg_micro:.2f}) in last {VELOCITY_WINDOW_SECONDS}s "
                f"followed by high-value \u20b9{current_tx.amount:.2f}"
            )
            return {"flagged": True, "reason": reason, "confidence": confidence}

    return {"flagged": False, "reason": "", "confidence": 0.0}
