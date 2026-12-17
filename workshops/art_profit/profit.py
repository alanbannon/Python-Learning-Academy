"""Pure business logic for the artwork profit workshop."""
from decimal import Decimal, InvalidOperation

def amount(value):
    try:
        number = Decimal(str(value))
    except (InvalidOperation, ValueError, TypeError):
        raise ValueError("Enter a valid number.") from None
    if not number.is_finite() or number < 0:
        raise ValueError("Amounts must be finite and non-negative.")
    return number

def calculate_profit(price, materials, commission):
    return amount(price) - amount(materials) - amount(commission)
