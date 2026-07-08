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
        "velocity":    _velocity_fraud,
        "foreign":     _foreign_fraud,
        "luxury":      _luxury_fraud,
        "takeover":    _takeover_fraud,
        "new_account": _new_account_fraud,
        "signature":   _signature_fraud,
    }

    if fraud_type == "random":
        fraud_type = random.choice(list(fraud_scenarios.keys()))

    return fraud_scenarios[fraud_type](user_id, state)


def _velocity_fraud(user_id, state):
    """Pre-seed micro-transactions into history, then generate a high-value tx."""
    now = time.time()
    # Inject 6 micro-transactions (< ₹50) within the last 50 seconds
    for i in range(6):
        micro_tx = Transaction(
            transaction_id=str(uuid.uuid4())[:12],
            user_id=user_id,
            amount=round(random.uniform(10, 45), 2),
            timestamp=now - random.uniform(5, 50),
            merchant_category=random.choice([
                MerchantCategory.GROCERY, MerchantCategory.FUEL,
                MerchantCategory.PHARMACY
            ]),
            merchant_location=state["home_city"],
            user_home_city=state["home_city"],
            is_foreign_location=False,
            account_age_days=state["account_age_days"],
            password_changed_recently=False,
            user_30day_avg=round(state["avg_30d"], 2)
        )
        state["history"].append(micro_tx)

    # The high-value transaction that follows the micro burst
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


def _signature_fraud(user_id, state):
    """Seed history with prefix transactions that complete a known fraud signature."""
    now = time.time()
    sig = random.choice(["sig001", "sig002", "sig003", "sig005"])

    if sig == "sig001":
        # SIG001: GsDGsDExD — two small grocery + large electronics
        for _ in range(2):
            state["history"].append(Transaction(
                transaction_id=str(uuid.uuid4())[:12], user_id=user_id,
                amount=round(random.uniform(10, 45), 2),
                timestamp=now - random.uniform(2, 15),
                merchant_category=MerchantCategory.GROCERY,
                merchant_location=state["home_city"],
                user_home_city=state["home_city"],
                is_foreign_location=False,
                account_age_days=state["account_age_days"],
                password_changed_recently=False,
                user_30day_avg=round(state["avg_30d"], 2)
            ))
        return Transaction(
            transaction_id=str(uuid.uuid4())[:12], user_id=user_id,
            amount=round(random.uniform(5000, 20000), 2),
            timestamp=now,
            merchant_category=MerchantCategory.ELECTRONICS,
            merchant_location=state["home_city"],
            user_home_city=state["home_city"],
            is_foreign_location=False,
            account_age_days=state["account_age_days"],
            password_changed_recently=False,
            user_30day_avg=round(state["avg_30d"], 2)
        )

    elif sig == "sig002":
        # SIG002: AmFOhF — ATM foreign + online high foreign
        foreign_city = random.choice(FOREIGN_CITIES)
        state["history"].append(Transaction(
            transaction_id=str(uuid.uuid4())[:12], user_id=user_id,
            amount=round(random.uniform(50, 499), 2),
            timestamp=now - random.uniform(2, 10),
            merchant_category=MerchantCategory.ATM,
            merchant_location=foreign_city,
            user_home_city=state["home_city"],
            is_foreign_location=True,
            account_age_days=state["account_age_days"],
            password_changed_recently=False,
            user_30day_avg=round(state["avg_30d"], 2)
        ))
        return Transaction(
            transaction_id=str(uuid.uuid4())[:12], user_id=user_id,
            amount=round(random.uniform(500, 4999), 2),
            timestamp=now,
            merchant_category=MerchantCategory.ONLINE_RETAIL,
            merchant_location=foreign_city,
            user_home_city=state["home_city"],
            is_foreign_location=True,
            account_age_days=state["account_age_days"],
            password_changed_recently=False,
            user_30day_avg=round(state["avg_30d"], 2)
        )

    elif sig == "sig003":
        # SIG003: LhDLxD — luxury high + luxury extreme
        state["history"].append(Transaction(
            transaction_id=str(uuid.uuid4())[:12], user_id=user_id,
            amount=round(random.uniform(500, 4999), 2),
            timestamp=now - random.uniform(2, 10),
            merchant_category=MerchantCategory.LUXURY,
            merchant_location=state["home_city"],
            user_home_city=state["home_city"],
            is_foreign_location=False,
            account_age_days=state["account_age_days"],
            password_changed_recently=False,
            user_30day_avg=round(state["avg_30d"], 2)
        ))
        return Transaction(
            transaction_id=str(uuid.uuid4())[:12], user_id=user_id,
            amount=round(random.uniform(5000, 25000), 2),
            timestamp=now,
            merchant_category=MerchantCategory.LUXURY,
            merchant_location=state["home_city"],
            user_home_city=state["home_city"],
            is_foreign_location=False,
            account_age_days=state["account_age_days"],
            password_changed_recently=False,
            user_30day_avg=round(state["avg_30d"], 2)
        )

    else:
        # SIG005: TxFAxF — travel extreme foreign + ATM extreme foreign
        foreign_city = random.choice(FOREIGN_CITIES)
        state["history"].append(Transaction(
            transaction_id=str(uuid.uuid4())[:12], user_id=user_id,
            amount=round(random.uniform(5000, 30000), 2),
            timestamp=now - random.uniform(2, 10),
            merchant_category=MerchantCategory.TRAVEL,
            merchant_location=foreign_city,
            user_home_city=state["home_city"],
            is_foreign_location=True,
            account_age_days=state["account_age_days"],
            password_changed_recently=False,
            user_30day_avg=round(state["avg_30d"], 2)
        ))
        return Transaction(
            transaction_id=str(uuid.uuid4())[:12], user_id=user_id,
            amount=round(random.uniform(5000, 25000), 2),
            timestamp=now,
            merchant_category=MerchantCategory.ATM,
            merchant_location=foreign_city,
            user_home_city=state["home_city"],
            is_foreign_location=True,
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
