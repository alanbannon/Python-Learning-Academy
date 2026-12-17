# Workshop: build an artwork profit application

## Requirements
Python 3.11+; standard library only.

## Run
1. Extract the ZIP into a new folder.
2. Open the folder containing main.py in File Explorer.
3. Type cmd into the address bar and press Enter.
4. Run python main.py.
5. Enter 250, 45 and 50. Expect £155.00.

## Test
Run python -m unittest -v. Four tests check the normal sale, a loss, decimal values and invalid input.

## Development stages
1. Requirements: calculate net profit from three non-negative monetary inputs.
2. Design: separate calculation logic (profit.py) from interaction (main.py).
3. Implement: use Decimal to avoid binary floating-point surprises.
4. Verify: run the automated tests and try incorrect input.
5. Extend: add optional packaging costs, then extend the tests and interface.
6. Document: record changed requirements and run instructions.

This is a learning application, not an accounting system. No actual transactions are made.
