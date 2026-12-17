'use strict';
window.ACADEMY_LAB_DATA = {
  "projects": [
    {
      "id": "art-profit",
      "title": "Artwork profit calculator",
      "level": "Foundation",
      "goal": "Use variables, functions and arithmetic to calculate the net profit on a painting.",
      "steps": [
        "Define a function accepting price, materials and commission.",
        "Return price minus both costs.",
        "Print the profit for a £250 painting costing £45 in materials and £50 in commission.",
        "Try your own figures after passing the example."
      ],
      "starter": "def profit(price, materials, commission):\n    # Replace this line with the calculation\n    return 0\n\nprint(f'Profit: £{profit(250, 45, 50):.2f}')",
      "solution": "def profit(price, materials, commission):\n    return price - materials - commission\n\nprint(f'Profit: £{profit(250, 45, 50):.2f}')",
      "expected": "Profit: £155.00",
      "filename": "art_profit.py"
    },
    {
      "id": "spanish",
      "title": "Spanish vocabulary generator",
      "level": "Foundation",
      "goal": "Build a small bilingual vocabulary tool using dictionaries and loops.",
      "steps": [
        "Add the missing Spanish translation for friend.",
        "Loop over the dictionary in insertion order.",
        "Print each English and Spanish pair separated by a colon."
      ],
      "starter": "words = {'hello': 'hola', 'thanks': 'gracias'}\n# Add friend: amigo\nfor english, spanish in words.items():\n    print(f'{english}: {spanish}')",
      "solution": "words = {'hello': 'hola', 'thanks': 'gracias', 'friend': 'amigo'}\nfor english, spanish in words.items():\n    print(f'{english}: {spanish}')",
      "expected": "hello: hola\nthanks: gracias\nfriend: amigo",
      "filename": "spanish_words.py"
    },
    {
      "id": "catalogue",
      "title": "Artwork database",
      "level": "Practical",
      "goal": "Create a SQLite catalogue and retrieve the total asking price.",
      "steps": [
        "Create an in-memory table.",
        "Insert Coastal Study at 150 and Blue Study at 80.",
        "Query SUM(price) and display the total."
      ],
      "starter": "import sqlite3\nwith sqlite3.connect(':memory:') as db:\n    db.execute('CREATE TABLE art (title TEXT, price INTEGER)')\n    db.execute('INSERT INTO art VALUES (?, ?)', ('Coastal Study', 150))\n    # Insert the second artwork here\n    total = db.execute('SELECT SUM(price) FROM art').fetchone()[0]\n    print(f'Total: £{total}')",
      "solution": "import sqlite3\nwith sqlite3.connect(':memory:') as db:\n    db.execute('CREATE TABLE art (title TEXT, price INTEGER)')\n    db.executemany('INSERT INTO art VALUES (?, ?)', [('Coastal Study', 150), ('Blue Study', 80)])\n    total = db.execute('SELECT SUM(price) FROM art').fetchone()[0]\n    print(f'Total: £{total}')",
      "expected": "Total: £230",
      "filename": "catalogue.py"
    },
    {
      "id": "web-status",
      "title": "Website status monitor",
      "level": "Practical",
      "goal": "Classify sample HTTP status codes before attempting real network checks.",
      "steps": [
        "Use a function to classify 200 as OK, 404 as Client error and 503 as Server error.",
        "Use a loop over the sample statuses.",
        "This lab deliberately uses fictional data and makes no network requests."
      ],
      "starter": "def classify(status):\n    if 200 <= status < 300:\n        return 'OK'\n    # Add checks for 400–499 and 500–599\n    return 'Other'\n\nfor status in [200, 404, 503]:\n    print(f'{status}: {classify(status)}')",
      "solution": "def classify(status):\n    if 200 <= status < 300:\n        return 'OK'\n    if 400 <= status < 500:\n        return 'Client error'\n    if 500 <= status < 600:\n        return 'Server error'\n    return 'Other'\n\nfor status in [200, 404, 503]:\n    print(f'{status}: {classify(status)}')",
      "expected": "200: OK\n404: Client error\n503: Server error",
      "filename": "status_monitor.py"
    },
    {
      "id": "paper-crypto",
      "title": "Crypto paper-trade calculator",
      "level": "Practical",
      "goal": "Calculate a fictional position size and percentage change without real orders or live prices.",
      "steps": [
        "Use a virtual account of £1000 and a risk budget of 1%.",
        "Use an example entry of £100 and stop of £95.",
        "Divide the cash risk by the entry-to-stop distance; display the result.",
        "This ignores fees and slippage; it is a maths exercise, not a trading recommendation."
      ],
      "starter": "equity = 1000\nrisk_fraction = 0.01\nentry = 100\nstop = 95\nrisk_cash = equity * risk_fraction\nunits = 0  # calculate the position size\nprint(f'Risk: £{risk_cash:.2f}')\nprint(f'Units: {units:.2f}')",
      "solution": "equity = 1000\nrisk_fraction = 0.01\nentry = 100\nstop = 95\nrisk_cash = equity * risk_fraction\nif entry <= stop:\n    raise ValueError('Stop must be below entry in this example')\nunits = risk_cash / (entry - stop)\nprint(f'Risk: £{risk_cash:.2f}')\nprint(f'Units: {units:.2f}')",
      "expected": "Risk: £10.00\nUnits: 2.00",
      "filename": "paper_trade.py"
    },
    {
      "id": "csv-report",
      "title": "CSV visitor report",
      "level": "Practical",
      "goal": "Read a small CSV dataset and calculate a total and average.",
      "steps": [
        "Parse the in-memory CSV using csv.DictReader.",
        "Convert visitor counts into integers.",
        "Display total 24 and average 6.0."
      ],
      "starter": "import csv\nfrom io import StringIO\nsource = StringIO('day,visitors\\nMon,3\\nTue,7\\nWed,5\\nThu,9\\n')\nrows = list(csv.DictReader(source))\ncounts = []  # extract the visitor values\nprint(f'Total: {sum(counts)}')\nprint(f'Average: {sum(counts)/len(counts):.1f}')",
      "solution": "import csv\nfrom io import StringIO\nsource = StringIO('day,visitors\\nMon,3\\nTue,7\\nWed,5\\nThu,9\\n')\ncounts = [int(row['visitors']) for row in csv.DictReader(source)]\nprint(f'Total: {sum(counts)}')\nprint(f'Average: {sum(counts)/len(counts):.1f}')",
      "expected": "Total: 24\nAverage: 6.0",
      "filename": "visitor_report.py"
    }
  ],
  "debug": [
    {
      "id": "syntax",
      "title": "Missing closing bracket",
      "level": "SyntaxError",
      "goal": "Find and close the unfinished function call.",
      "steps": [
        "Run the faulty program.",
        "Read the final error line.",
        "Fix the bracket and check the output."
      ],
      "starter": "print('Hello, Python!'",
      "solution": "print('Hello, Python!')",
      "expected": "Hello, Python!",
      "filename": "fix_syntax.py"
    },
    {
      "id": "name",
      "title": "Misspelt variable",
      "level": "NameError",
      "goal": "Use the same variable name when assigning and reading.",
      "steps": [
        "Run the faulty program.",
        "Compare the names in the assignment and print call."
      ],
      "starter": "price = 150\nprint(prcie)",
      "solution": "price = 150\nprint(price)",
      "expected": "150",
      "filename": "fix_name.py"
    },
    {
      "id": "indent",
      "title": "Incorrect indentation",
      "level": "IndentationError",
      "goal": "Indent a loop body using four spaces.",
      "steps": [
        "Run the program.",
        "Indent the print statement.",
        "Check the three lines of output."
      ],
      "starter": "for n in range(1, 4):\nprint(n)",
      "solution": "for n in range(1, 4):\n    print(n)",
      "expected": "1\n2\n3",
      "filename": "fix_indent.py"
    },
    {
      "id": "type",
      "title": "Text versus numbers",
      "level": "TypeError",
      "goal": "Convert numeric text before doing arithmetic.",
      "steps": [
        "Run the faulty program.",
        "Convert the price to an integer before subtracting cost."
      ],
      "starter": "price = '150'\ncost = 25\nprint(price - cost)",
      "solution": "price = '150'\ncost = 25\nprint(int(price) - cost)",
      "expected": "125",
      "filename": "fix_type.py"
    },
    {
      "id": "index",
      "title": "List position out of range",
      "level": "IndexError",
      "goal": "Use zero-based list positions.",
      "steps": [
        "The list contains three items.",
        "Print its third item, not a fourth item."
      ],
      "starter": "words = ['hola', 'gracias', 'amigo']\nprint(words[3])",
      "solution": "words = ['hola', 'gracias', 'amigo']\nprint(words[2])",
      "expected": "amigo",
      "filename": "fix_index.py"
    },
    {
      "id": "logic",
      "title": "A program that runs but gives the wrong answer",
      "level": "Logic error",
      "goal": "Notice that successful execution does not guarantee correctness.",
      "steps": [
        "Calculate 200 minus 35 minus 40.",
        "Find the incorrect arithmetic operator."
      ],
      "starter": "price = 200\nmaterials = 35\ncommission = 40\nprint(price - materials + commission)",
      "solution": "price = 200\nmaterials = 35\ncommission = 40\nprint(price - materials - commission)",
      "expected": "125",
      "filename": "fix_logic.py"
    },
    {
      "id": "zero",
      "title": "Division by zero",
      "level": "ZeroDivisionError",
      "goal": "Handle an empty collection explicitly.",
      "steps": [
        "An empty list has length zero.",
        "Use a conditional to print No data when the list is empty."
      ],
      "starter": "values = []\nprint(sum(values) / len(values))",
      "solution": "values = []\nif values:\n    print(sum(values) / len(values))\nelse:\n    print('No data')",
      "expected": "No data",
      "filename": "fix_zero.py"
    }
  ],
  "refs": [
    [
      "print()",
      "Basics",
      "Display values.",
      "print('Hello', 42)"
    ],
    [
      "input()",
      "Basics",
      "Read a line of text; supply input before running in the Academy.",
      "name = input('Name: ')"
    ],
    [
      "len()",
      "Basics",
      "Count items or characters.",
      "len(['a', 'b'])"
    ],
    [
      "int()",
      "Types",
      "Convert compatible values to integers.",
      "int('42')"
    ],
    [
      "float()",
      "Types",
      "Convert compatible values to floating-point numbers.",
      "float('3.5')"
    ],
    [
      "str()",
      "Types",
      "Convert a value to text.",
      "str(42)"
    ],
    [
      "bool()",
      "Types",
      "Convert a value to its truth value.",
      "bool([])"
    ],
    [
      "type()",
      "Types",
      "Inspect a value's type.",
      "type(42)"
    ],
    [
      "f-string",
      "Strings",
      "Insert expressions into text.",
      "f'Profit: £{125:.2f}'"
    ],
    [
      "strip()",
      "Strings",
      "Remove leading and trailing whitespace.",
      "' hello '.strip()"
    ],
    [
      "split()",
      "Strings",
      "Split text into a list.",
      "'a,b'.split(',')"
    ],
    [
      "join()",
      "Strings",
      "Join strings with a separator.",
      "', '.join(['a','b'])"
    ],
    [
      "lower()",
      "Strings",
      "Return lowercase text.",
      "'HOLA'.lower()"
    ],
    [
      "if / elif / else",
      "Control flow",
      "Choose a branch based on a condition.",
      "if price > 100:\n    print('High')"
    ],
    [
      "for",
      "Control flow",
      "Iterate over a sequence.",
      "for n in range(3):\n    print(n)"
    ],
    [
      "while",
      "Control flow",
      "Repeat while a condition is true.",
      "while count < 3:\n    count += 1"
    ],
    [
      "range()",
      "Control flow",
      "Generate a sequence of integers, excluding the stop.",
      "range(1, 4)"
    ],
    [
      "break",
      "Control flow",
      "Exit the nearest loop.",
      "for n in range(5):\n    if n == 2:\n        break"
    ],
    [
      "continue",
      "Control flow",
      "Skip to the next iteration.",
      "for n in range(3):\n    if n == 1:\n        continue"
    ],
    [
      "def / return",
      "Functions",
      "Define a reusable function and return a value.",
      "def double(n):\n    return n * 2"
    ],
    [
      "list / append()",
      "Collections",
      "Store ordered values and append an item.",
      "words = ['hola']\nwords.append('gracias')"
    ],
    [
      "dict / get()",
      "Collections",
      "Store key-value pairs; get with a fallback.",
      "prices = {'art': 150}\nprices.get('art', 0)"
    ],
    [
      "set()",
      "Collections",
      "Store unique hashable values.",
      "set([1, 1, 2])"
    ],
    [
      "tuple",
      "Collections",
      "An immutable ordered sequence.",
      "point = (3, 4)"
    ],
    [
      "enumerate()",
      "Collections",
      "Iterate with an index.",
      "for i, word in enumerate(words):\n    print(i, word)"
    ],
    [
      "zip()",
      "Collections",
      "Pair corresponding items.",
      "list(zip(['a','b'], [1,2]))"
    ],
    [
      "sum()",
      "Calculations",
      "Add numeric values.",
      "sum([3, 7, 5])"
    ],
    [
      "min() / max()",
      "Calculations",
      "Find smallest and largest values.",
      "max([3, 7, 5])"
    ],
    [
      "round()",
      "Calculations",
      "Round a number; binary floats have precision limits.",
      "round(3.14159, 2)"
    ],
    [
      "sorted()",
      "Collections",
      "Return a sorted list.",
      "sorted([3, 1, 2])"
    ],
    [
      "= / ==",
      "Operators",
      "Assignment versus equality comparison.",
      "x = 5\nprint(x == 5)"
    ],
    [
      "and / or / not",
      "Operators",
      "Combine or negate Boolean conditions.",
      "price > 0 and cost >= 0"
    ],
    [
      "try / except",
      "Errors",
      "Handle a specific exception.",
      "try:\n    n = int('abc')\nexcept ValueError:\n    print('Not a number')"
    ],
    [
      "raise",
      "Errors",
      "Signal an exception.",
      "raise ValueError('Invalid amount')"
    ],
    [
      "assert",
      "Testing",
      "Check a condition in development; not input validation.",
      "assert 2 + 2 == 4"
    ],
    [
      "pathlib.Path",
      "Files",
      "Represent file paths and read/write text.",
      "from pathlib import Path\nPath('notes.txt').read_text(encoding='utf-8')"
    ],
    [
      "with open()",
      "Files",
      "Open a file and close it automatically.",
      "with open('notes.txt', encoding='utf-8') as f:\n    print(f.read())"
    ],
    [
      "csv.DictReader",
      "Files",
      "Read CSV rows as dictionaries.",
      "import csv\n# with open('data.csv', newline='') as f:\n#     rows = list(csv.DictReader(f))"
    ],
    [
      "json.loads()",
      "Data",
      "Parse JSON text.",
      "import json\njson.loads('{\"price\": 150}')"
    ],
    [
      "json.dumps()",
      "Data",
      "Convert compatible Python data to JSON.",
      "import json\njson.dumps({'price': 150})"
    ],
    [
      "sqlite3.connect()",
      "Data",
      "Connect to a SQLite database.",
      "import sqlite3\nwith sqlite3.connect(':memory:') as db:\n    print(db.execute('SELECT 1').fetchone())"
    ],
    [
      "datetime.date",
      "Data",
      "Work with calendar dates.",
      "from datetime import date\nprint(date.today())"
    ],
    [
      "import",
      "Modules",
      "Import a module or symbol.",
      "import math\nprint(math.sqrt(16))"
    ],
    [
      "python -m pip",
      "Tools",
      "Run pip for the selected Python interpreter.",
      "python -m pip --version"
    ],
    [
      "python -m venv",
      "Tools",
      "Create a separate Python environment.",
      "python -m venv .venv"
    ],
    [
      "python -m unittest",
      "Tools",
      "Discover and execute unit tests.",
      "python -m unittest discover -v"
    ],
    [
      "python --version",
      "Tools",
      "Check the version from Command Prompt.",
      "python --version"
    ],
    [
      "exit()",
      "Tools",
      "Leave the interactive Python prompt.",
      "exit()"
    ]
  ],
  "templates": [
    {
      "id": "st-art",
      "title": "Streamlit artwork profit dashboard",
      "filename": "streamlit_art.py",
      "goal": "Build a browser app with input controls and a live calculated metric.",
      "code": "import streamlit as st\n\nst.set_page_config(page_title='Artwork profit')\nst.title('Artwork profit calculator')\nprice = st.number_input('Selling price (£)', min_value=0.0, value=250.0)\nmaterials = st.number_input('Materials (£)', min_value=0.0, value=45.0)\ncommission = st.number_input('Commission (£)', min_value=0.0, value=50.0)\nst.metric('Net profit', f'£{price-materials-commission:.2f}')\n",
      "check": "Initial profit should be £155.00; change a value and check it updates."
    },
    {
      "id": "st-chart",
      "title": "Streamlit visitor chart",
      "filename": "streamlit_visitors.py",
      "goal": "Display sample data, an interactive slider and a chart.",
      "code": "import streamlit as st\n\nst.title('Website visitor dashboard — sample data')\ncounts = [3, 7, 5, 9, 12, 6, 10]\ndays = st.slider('Days to display', 1, len(counts), 4)\nvisible = counts[:days]\nst.metric('Total visitors', sum(visible))\nst.bar_chart(visible)\n",
      "check": "At four days the total is 24. Adjust the slider."
    },
    {
      "id": "st-csv",
      "title": "Streamlit CSV data explorer",
      "filename": "streamlit_csv.py",
      "goal": "Upload a CSV, preview its rows and show summary counts.",
      "code": "import csv\nfrom io import StringIO\nimport streamlit as st\n\nst.title('CSV explorer')\nfile = st.file_uploader('Choose a UTF-8 CSV', type=['csv'])\nif file is not None:\n    try:\n        text = file.getvalue().decode('utf-8-sig')\n        reader = csv.DictReader(StringIO(text))\n        rows = list(reader)\n        st.metric('Rows', len(rows))\n        st.write('Columns:', reader.fieldnames or [])\n        st.dataframe(rows[:100])\n    except (UnicodeError, csv.Error) as exc:\n        st.error(str(exc))\n",
      "check": "Upload a small, non-sensitive test CSV and compare its row count."
    },
    {
      "id": "tk-art",
      "title": "Windows artwork calculator",
      "filename": "desktop_art.py",
      "goal": "Create a native window using Python's Tkinter library.",
      "code": "import tkinter as tk\nfrom tkinter import ttk\n\nroot = tk.Tk()\nroot.title('Artwork profit calculator')\nroot.geometry('390x300')\nframe = ttk.Frame(root, padding=20)\nframe.pack(fill='both', expand=True)\nfields = []\nfor label, value in [('Selling price', '250'), ('Materials', '45'), ('Commission', '50')]:\n    ttk.Label(frame, text=label + ' (£)').pack(anchor='w')\n    entry = ttk.Entry(frame)\n    entry.insert(0, value)\n    entry.pack(fill='x', pady=(0, 8))\n    fields.append(entry)\nresult = tk.StringVar(value='Press Calculate')\ndef calculate():\n    try:\n        price, cost, fee = (float(e.get()) for e in fields)\n        if min(price, cost, fee) < 0:\n            raise ValueError()\n        result.set(f'Profit: £{price-cost-fee:.2f}')\n    except ValueError:\n        result.set('Enter non-negative numbers.')\nttk.Button(frame, text='Calculate', command=calculate).pack()\nttk.Label(frame, textvariable=result).pack(pady=12)\nroot.mainloop()\n",
      "check": "Click Calculate; initial result is £155.00. Enter invalid text and check the error."
    },
    {
      "id": "tk-vocab",
      "title": "Windows Spanish flashcards",
      "filename": "desktop_spanish.py",
      "goal": "Build a simple flashcard desktop application with event-driven buttons.",
      "code": "import tkinter as tk\nfrom tkinter import ttk\n\ncards = [('Hello', 'Hola'), ('Thank you', 'Gracias'), ('Friend', 'Amigo')]\nindex = 0\nroot = tk.Tk()\nroot.title('Spanish flashcards')\nroot.geometry('360x220')\nword = tk.StringVar(value=cards[0][0])\nttk.Label(root, textvariable=word, font=('Segoe UI', 24)).pack(pady=30)\ndef reveal():\n    word.set(cards[index][1])\ndef next_card():\n    global index\n    index = (index + 1) % len(cards)\n    word.set(cards[index][0])\nttk.Button(root, text='Reveal Spanish', command=reveal).pack(pady=5)\nttk.Button(root, text='Next card', command=next_card).pack(pady=5)\nroot.mainloop()\n",
      "check": "Reveal Hello → Hola, then select Next card."
    }
  ]
};
