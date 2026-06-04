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
