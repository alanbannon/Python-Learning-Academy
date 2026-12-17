"""V1.2 formative assessment: output and simple AST evidence, not proof of correctness."""
import ast
import re
from academy.editor import run_practice

# Each exercise uses the existing lesson task, with a visible marking rule.
RULES = [
    ("Print a greeting including your name.", "Use print() and display a greeting containing at least two words.", "print", "greeting"),
    ("Calculate profit from 200, 35 and 40.", "Use subtraction and display 125 (currency labels are fine).", "subtract", "125"),
    ("Change stock to 8.", "Use an if statement and display Stock available.", "if", "stock available"),
    ("Add Amigo and print every vocabulary word.", "Use a for loop and print Hola, Gracias, Gimnasio and Amigo.", "for", "words"),
    ("Define double and call it with 7.", "Define a function named double, use return, and display 14.", "double", "14"),
    ("Write notes.txt and read it back.", "Use notes.txt, write_text and read_text; display your non-empty message.", "file", "nonempty"),
    ("Insert Blue Study at 80 and display the catalogue.", "Use SQLite execute() and display both Coastal Study at 150 and Blue Study at 80.", "sqlite", "catalogue"),
    ("Calculate the mean of 2, 4, 6 and 8.", "Use sum() and len(), and display 5 (or 5.0).", "mean", "5"),
    ("Call remaining_budget with 250 and 90.", "Define or use the remaining_budget function and display 160.", "budget", "160"),
    ("Add GBP to the JSON response.", "Use json.loads() and display GBP.", "json", "gbp"),
    ("Add the Python rule and demonstrate it.", "Use an if statement and display Open the Python Academy.", "if", "open the python academy"),
    ("Add the third artwork at price 80, cost 20.", "Define profit(), use a loop and display the total 240.", "project", "240"),
]

def public_rules():
    return [{'title': title, 'criteria': criteria} for title, criteria, _, _ in RULES]

def evidence(tree, concept):
    nodes = list(ast.walk(tree))
    calls = {n.func.id if isinstance(n.func, ast.Name) else n.func.attr
             for n in nodes if isinstance(n, ast.Call) and isinstance(n.func, (ast.Name, ast.Attribute))}
    defs = {n.name: n for n in nodes if isinstance(n, ast.FunctionDef)}
    def has(cls):
        return any(isinstance(n, cls) for n in nodes)
    if concept == 'print': return 'print' in calls
    if concept == 'subtract': return has(ast.Sub)
    if concept == 'if': return has(ast.If)
    if concept == 'for': return has(ast.For)
    if concept == 'double':
        return ('double' in defs and 'double' in calls
                and any(isinstance(n, ast.Return) for n in ast.walk(defs['double'])))
    if concept == 'file':
        return {'write_text', 'read_text'} <= calls and any(
            isinstance(n, ast.Constant) and n.value == 'notes.txt' for n in nodes)
    if concept == 'sqlite': return 'execute' in calls and any(
        isinstance(n, ast.Import) and any(a.name == 'sqlite3' for a in n.names) for n in nodes)
    if concept == 'mean': return {'sum', 'len'} <= calls
    if concept == 'budget': return 'remaining_budget' in defs and 'remaining_budget' in calls
    if concept == 'json': return 'loads' in calls
    if concept == 'project': return 'profit' in defs and 'profit' in calls and has(ast.For)
    return False

def matches(output, target):
    lines = [line.strip().casefold() for line in output.splitlines() if line.strip()]
    last = lines[-1] if lines else ''
    if target == 'nonempty': return bool(last)
    if target == 'greeting':
        return any(re.search(r'\b(hello|hi|hola|welcome|good morning|good afternoon|good evening)\b', l)
                   and len(re.findall(r'\b\w+\b', l)) >= 2 for l in lines)
    if target == 'words': return all(any(re.search(r'\b'+w+r'\b', l) for l in lines)
                                     for w in ('hola','gracias','gimnasio','amigo'))
    if target == 'catalogue':
        return all(any(name in l and re.search(r'(?<![\d.])'+num+r'(?:\.0+)?(?![\d.])', l)
                       for l in lines) for name,num in [('coastal study','150'),('blue study','80')])
    if target.isdecimal():
        # The final displayed number must be the requested result, not a substring.
        found = re.search(r'(?<![\w.])(-?\d+(?:\.\d+)?)\s*$', last)
        return bool(found and float(found.group(1)) == int(target))
    return last.rstrip('.!') == target

def assess(index, code, stdin=''):
    if type(index) is not int or not 0 <= index < len(RULES):
        raise ValueError('Unknown assessment lesson.')
    if not isinstance(code, str) or not code.strip() or len(code) > 16000:
        raise ValueError('Enter between 1 and 16,000 characters of Python.')
    if not isinstance(stdin, str) or len(stdin) > 4000:
        raise ValueError('Input must be text of at most 4,000 characters.')
    _, criteria, concept, target = RULES[index]
    try:
        tree = ast.parse(code)
        structure = evidence(tree, concept)
    except (SyntaxError, ValueError, RecursionError):
        structure = False
    result = run_practice(code, stdin)
    ran = bool(result['ok'])
    output_ok = ran and matches(result['output'], target)
    checks = [
        {'label': 'Runs without error', 'passed': ran, 'hint': 'Read the Python error and correct it before trying again.'},
        {'label': 'Uses the lesson technique', 'passed': structure, 'hint': criteria},
        {'label': 'Produces the requested result', 'passed': output_ok, 'hint': criteria},
    ]
    score = sum(check['passed'] for check in checks)
    return {**result, 'assessment': {'score': score, 'total': len(checks), 'passed': score == len(checks), 'checks': checks}}
