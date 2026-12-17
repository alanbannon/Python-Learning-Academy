"""Local learning server, with no third-party dependencies."""
import json
import os
import secrets
from pathlib import Path
import subprocess
import sys
import tempfile
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from academy.lessons import LESSONS
from academy.editor import run_practice
from academy.assessment import assess, public_rules
from academy.tutor import config as tutor_config, local_tutor, online_tutor
from academy.workshop import workshop_zip

ROOT = Path(__file__).resolve().parent
VERSION = '3.0'

def run_example(index):
    if type(index) is not int or not 0 <= index < len(LESSONS):
        raise ValueError('Unknown lesson')
    # Run only the bundled, reviewed examples; no user-supplied code is accepted.
    with tempfile.TemporaryDirectory(prefix='python-academy-') as folder:
        result = subprocess.run([sys.executable, '-I', '-X', 'utf8', '-c', LESSONS[index]['code']], cwd=folder, capture_output=True, encoding='utf-8', errors='replace', timeout=5, env={k:v for k,v in os.environ.items() if k.upper() not in ('ACADEMY_OPENAI_API_KEY','OPENAI_API_KEY')})
    return {'output': result.stdout, 'error': result.stderr, 'ok': result.returncode == 0}

class Handler(BaseHTTPRequestHandler):
    def send_data(self, data, content_type, status=200, filename=None):
        self.send_response(status)
        self.send_header('Content-Type', content_type)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        if filename:
            self.send_header('Content-Disposition', f'attachment; filename="{filename}"')
        self.end_headers()
        self.wfile.write(data)

    def send_json(self, obj, status=200):
        self.send_data(json.dumps(obj, ensure_ascii=False).encode('utf-8'), 'application/json; charset=utf-8', status)

    def valid_host(self):
        return self.headers.get('Host') in {f'127.0.0.1:{self.server.server_port}', f'localhost:{self.server.server_port}'}

    def do_GET(self):
        if not self.valid_host():
            return self.send_json({'error':'Local access only'}, 403)
        if self.path == '/api/status':
            return self.send_json({'version': VERSION, 'lesson_count': len(LESSONS), 'assessment_available': len(public_rules()) == len(LESSONS) and bool(LESSONS), 'editor_enabled': bool(getattr(self.server, 'editor_token', ''))})
        if self.path == '/api/editor':
            token = getattr(self.server, 'editor_token', '')
            return self.send_json({'enabled': bool(token), 'token': token})
        if self.path == '/api/tutor/config':
            return self.send_json(tutor_config())
        if self.path == '/api/lessons':
            return self.send_json([dict(lesson, assessment=rule) for lesson, rule in zip(LESSONS, public_rules())])
        if self.path == '/downloads/art-profit.zip':
            try:
                return self.send_data(workshop_zip(), 'application/zip', filename='art-profit-workshop.zip')
            except OSError:
                return self.send_json({'error':'Workshop files missing. Pull the latest GitHub update.'}, 503)
        assets = {'/lab.html': ('lab.html','text/html; charset=utf-8'), '/lab.js': ('lab.js','text/javascript; charset=utf-8'), '/lab-data.js': ('lab-data.js','text/javascript; charset=utf-8'), '/': ('index.html','text/html; charset=utf-8'), '/app.js': ('app.js','text/javascript; charset=utf-8'), '/editor.js': ('editor.js','text/javascript; charset=utf-8'), '/tutor.js': ('tutor.js','text/javascript; charset=utf-8'), '/narration.js': ('narration.js','text/javascript; charset=utf-8'), '/style.css': ('style.css','text/css; charset=utf-8'), '/handbook.html': ('handbook.html','text/html; charset=utf-8')}
        if self.path in assets:
            filename, content_type = assets[self.path]
            return self.send_data((ROOT / 'academy' / filename).read_bytes(), content_type)
        self.send_json({'error':'Not found'}, 404)

    def do_POST(self):
        if not self.valid_host() or self.headers.get('Origin') != f'http://{self.headers.get("Host")}':
            return self.send_json({'error':'Local Academy page only'}, 403)
        if self.path == '/api/tutor':
            try:
                size = int(self.headers.get('Content-Length', '0'))
                if not 0 < size <= 160000:
                    raise ValueError('Request too large or empty.')
                body = json.loads(self.rfile.read(size))
                if not isinstance(body, dict): raise ValueError('Invalid tutor request.')
                args = (body.get('lesson'), body.get('mode'), body.get('code', ''), body.get('error', ''), body.get('question', ''))
                if body.get('provider') == 'online':
                    token = getattr(self.server, 'editor_token', '')
                    if not token or not secrets.compare_digest(token, self.headers.get('X-Academy-Token', '')):
                        return self.send_json({'error':'Restart the Academy with its launcher before using online help.'}, 403)
                    answer = online_tutor(*args, consent=body.get('consent'))
                    return self.send_json({'answer': answer, 'provider': 'online'})
                if body.get('provider') != 'offline': raise ValueError('Unknown tutor provider.')
                return self.send_json({'answer': local_tutor(*args), 'provider': 'offline'})
            except (ValueError, TypeError, OSError) as exc:
                return self.send_json({'error': str(exc)}, 400)
        if self.path in ('/api/practice', '/api/assess'):
            token = getattr(self.server, 'editor_token', '')
            if not token or not secrets.compare_digest(token, self.headers.get('X-Academy-Token', '')):
                return self.send_json({'error':'Practice editor is disabled or session expired. Restart the Academy.'}, 403)
            try:
                size = int(self.headers.get('Content-Length', '0'))
                if not 0 < size <= 160000:
                    raise ValueError('Request is too large or empty.')
                body = json.loads(self.rfile.read(size))
                if not isinstance(body, dict) or body.get('trusted') is not True:
                    raise ValueError('Confirm that you trust the code before running it.')
                if self.path == '/api/assess':
                    return self.send_json(assess(body.get('lesson'), body.get('code'), body.get('stdin', '')))
                return self.send_json(run_practice(body.get('code'), body.get('stdin', '')))
            except (ValueError, TypeError, OSError) as exc:
                return self.send_json({'error': str(exc)}, 400)
        if self.path != '/api/run':
            return self.send_json({'error':'Not found'}, 404)
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size <= 256:
                raise ValueError('Invalid request')
            body = json.loads(self.rfile.read(size))
            return self.send_json(run_example(body['lesson']))
        except (ValueError, KeyError, TypeError, json.JSONDecodeError):
            return self.send_json({'error':'Invalid lesson request'}, 400)
        except subprocess.TimeoutExpired:
            return self.send_json({'error':'Example timed out'}, 500)

    def log_message(self, *args):
        pass

def main():
    try:
        server = ThreadingHTTPServer(('127.0.0.1', 8790), Handler)
    except OSError:
        print('Port 8790 is unavailable. An older Academy server or another application may already be running.\nStop that server with Ctrl+C in its own command window and relaunch.\nTo inspect the port, run: netstat -ano | findstr :8790')
        return 1
    server.editor_token = secrets.token_urlsafe(32) if '--enable-editor' in sys.argv else ''
    url = 'http://127.0.0.1:8790/'
    print(f'Python Learning Academy V{VERSION}\nProject folder: {ROOT}\nOpen {url}\nKeep this window open. Press Ctrl+C to stop.')
    if '--no-browser' not in sys.argv:
        threading.Timer(0.5, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\nAcademy stopped.')
    finally:
        server.server_close()
    return 0

if __name__ == '__main__':
    sys.exit(main())
