"""
Known fraud signature patterns encoded as symbol strings.
Used by Boyer-Moore and Horspool matching algorithms.
"""

# Each pattern uses the encoding from boyer_moore.encode_transaction_sequence:
# Category: G=Grocery, E=Electronics, L=Luxury, C=Crypto, A=ATM, F=Fuel,
#            R=Restaurant, O=Online, T=Travel, P=Pharmacy
# Amount:   s=small(<50), m=medium(<500), h=high(<5000), x=extreme(5000+)
# Location: D=Domestic, F=Foreign

FRAUD_SIGNATURES = [
    {
        "id": "SIG001",
        "name": "Card Testing → Large Electronics",
        "pattern": "GsDGsDExD",
        "description": "Two small grocery test charges followed by large domestic electronics purchase",
        "severity": "HIGH"
    },
    {
        "id": "SIG002",
        "name": "Foreign ATM Laundering",
        "pattern": "AmFOhF",
        "description": "ATM withdrawal abroad followed by high-value foreign online purchase",
        "severity": "CRITICAL"
    },
    {
        "id": "SIG003",
        "name": "Rapid Luxury Sequence",
        "pattern": "LhDLxD",
        "description": "Two consecutive high-value domestic luxury purchases",
        "severity": "HIGH"
    },
    {
        "id": "SIG004",
        "name": "Crypto Pump Pattern",
        "pattern": "CmDCmDCxD",
        "description": "Three crypto exchange transactions escalating in value",
        "severity": "CRITICAL"
    },
    {
        "id": "SIG005",
        "name": "Travel Account Takeover",
        "pattern": "TxFAxF",
        "description": "Extreme foreign travel spend followed by extreme foreign ATM withdrawal",
        "severity": "CRITICAL"
    },
    {
        "id": "SIG006",
        "name": "Micro-to-Macro Jump",
        "pattern": "GsDRsDExD",
        "description": "Small grocery + small restaurant + large electronics — card testing then exploit",
        "severity": "MEDIUM"
    },
]
