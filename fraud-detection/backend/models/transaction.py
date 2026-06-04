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
