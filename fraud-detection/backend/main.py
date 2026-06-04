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


@app.post("/process")
def process_single(tx: Transaction):
    """
    Process a single manually-submitted transaction through the full pipeline.
    Returns the labelled transaction with fraud reasons and triggered algorithms.
    """
    processed = run_pipeline(tx)
    return processed
