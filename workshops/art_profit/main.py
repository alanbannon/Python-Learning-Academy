"""Run this file from Command Prompt: python main.py"""
from profit import calculate_profit

def main():
    print("Artwork profit calculator")
    try:
        price = input("Selling price (£): ")
        materials = input("Materials (£): ")
        commission = input("Commission (£): ")
        print(f"Net profit: £{calculate_profit(price, materials, commission):.2f}")
    except ValueError as exc:
        print(f"Error: {exc}")
        return 1
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
