import unittest
from decimal import Decimal
from profit import calculate_profit

class ProfitTests(unittest.TestCase):
    def test_normal_sale(self):
        self.assertEqual(calculate_profit(250,45,50),Decimal("155"))
    def test_loss(self):
        self.assertEqual(calculate_profit(50,40,20),Decimal("-10"))
    def test_decimal_amounts(self):
        self.assertEqual(calculate_profit("10.50","0.30","0.20"),Decimal("10.00"))
    def test_invalid_amounts(self):
        for value in ["wrong", "-2", "NaN", "Infinity"]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                calculate_profit(value,0,0)

if __name__ == "__main__":
    unittest.main()
