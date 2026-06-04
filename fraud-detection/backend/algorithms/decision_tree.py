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
            f"Amount \u20b9{tx.amount:.0f} is {tx.amount/tx.user_30day_avg:.1f}\u00d7 "
            f"user's avg \u20b9{tx.user_30day_avg:.0f}"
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
            f"New account ({tx.account_age_days}d old) with large \u20b9{tx.amount:.0f} tx"
        )

    fraud_score = min(1.0, fraud_score)
    label = FraudLabel.FRAUDULENT if fraud_score >= 0.40 else FraudLabel.LEGITIMATE
    reason = " | ".join(reasons) if reasons else "No suspicious indicators"

    return label, round(fraud_score, 3), reason
