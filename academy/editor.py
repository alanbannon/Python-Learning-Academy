"""Run deliberately trusted local practice code. This is NOT a security sandbox."""
import os
import subprocess
import sys
import tempfile
import threading
import time

MAX_CODE = 16000
MAX_INPUT = 4000
MAX_OUTPUT = 64000
TIMEOUT = 5
LOCK = threading.Lock()

def run_practice(code, stdin=''):
    if not isinstance(code, str) or not code.strip() or len(code) > MAX_CODE:
        raise ValueError('Enter between 1 and 16,000 characters of Python.')
    if not isinstance(stdin, str) or len(stdin) > MAX_INPUT:
        raise ValueError('Input must be text of at most 4,000 characters.')
    if not LOCK.acquire(blocking=False):
        return {'ok': False, 'output': '', 'error': 'Another practice program is running.'}
    try:
        with tempfile.TemporaryDirectory(prefix='academy-practice-') as folder, tempfile.TemporaryFile() as inp, tempfile.TemporaryFile() as out, tempfile.TemporaryFile() as err:
            inp.write(stdin.encode('utf-8'))
            inp.seek(0)
            with subprocess.Popen([sys.executable, '-I', '-X', 'utf8', '-u', '-c', code], cwd=folder, stdin=inp, stdout=out, stderr=err, env={k:v for k,v in os.environ.items() if k.upper() not in ('ACADEMY_OPENAI_API_KEY','OPENAI_API_KEY')}) as proc:
                deadline = time.monotonic() + TIMEOUT
                reason = ''
                while proc.poll() is None:
                    if os.fstat(out.fileno()).st_size + os.fstat(err.fileno()).st_size > MAX_OUTPUT:
                        reason = 'Output limit reached. Program stopped.'
                    elif time.monotonic() >= deadline:
                        reason = 'Time limit reached (5 seconds). Program stopped.'
                    if reason:
                        proc.kill()
                        break
                    time.sleep(0.02)
                proc.wait()
                if os.fstat(out.fileno()).st_size + os.fstat(err.fileno()).st_size > MAX_OUTPUT:
                    reason = reason or 'Output limit reached.'
                out.seek(0)
                err.seek(0)
                stdout = out.read(MAX_OUTPUT).decode('utf-8', errors='replace')
                stderr = err.read(MAX_OUTPUT).decode('utf-8', errors='replace')
                if len(stdout) + len(stderr) > MAX_OUTPUT:
                    stderr = stderr[:max(0, MAX_OUTPUT-len(stdout))]
                    reason = reason or 'Output limit reached.'
                return {'ok': proc.returncode == 0 and not reason, 'output': stdout, 'error': '\n'.join(s for s in (stderr, reason) if s)}
    finally:
        LOCK.release()
