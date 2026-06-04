"""
Horspool Algorithm — simplified Boyer-Moore variant.
Used as secondary/confirmation pass after Boyer-Moore.
"""

from typing import List


def build_shift_table(pattern: str) -> dict:
    """Preprocess pattern for Horspool shift table."""
    m = len(pattern)
    table = {c: m for c in set("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz")}
    for i in range(m - 1):
        table[pattern[i]] = m - 1 - i
    return table


def horspool_search(text: str, pattern: str) -> List[int]:
    """
    Horspool pattern search.
    Returns list of match start positions.
    """
    n, m = len(text), len(pattern)
    if m == 0 or m > n:
        return []

    table = build_shift_table(pattern)
    matches = []
    i = m - 1

    while i < n:
        k = 0
        j = i
        while k < m and pattern[m - 1 - k] == text[j]:
            k += 1
            j -= 1
        if k == m:
            matches.append(j + 1)
        i += table.get(text[i], m)

    return matches
