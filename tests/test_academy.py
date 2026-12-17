import json
import threading
import unittest
from urllib.request import urlopen, Request
from urllib.error import HTTPError
from http.server import ThreadingHTTPServer
from app import Handler, run_example
from academy.editor import run_practice
from academy.lessons import LESSONS

class TestExamples(unittest.TestCase):
    def test_all_examples(self):
        expected = ['Hello, Python!','£95.00','Low stock','Total words: 3','125','Hola, amigo!','£150','Average: 6.0','£65.00','42.5','Open the Spanish practice lesson.','£180']
        for i, output in enumerate(expected):
            with self.subTest(lesson=i+1):
                result = run_example(i)
                self.assertTrue(result['ok'], result['error'])
                self.assertIn(output, result['output'])
    def test_invalid_ids(self):
        for i in [-1,12,True,'print(1)',None]:
            with self.assertRaises(ValueError):
                run_example(i)
    def test_course_structure(self):
        self.assertEqual(len(LESSONS),12)
        for l in LESSONS:
            self.assertEqual(len(l['options']),4)
            self.assertIn(l['answer'],range(4))

class TestHTTP(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
        cls.server.editor_token='test-token'
        cls.thread=threading.Thread(target=cls.server.serve_forever,daemon=True)
        cls.thread.start()
        cls.url=f'http://127.0.0.1:{cls.server.server_port}'
    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown();cls.server.server_close();cls.thread.join()
    def test_assets(self):
        for path in ['/','/handbook.html','/app.js','/editor.js','/style.css']:
            with urlopen(self.url+path) as r:
                self.assertEqual(r.status,200)
                self.assertTrue(r.read())
    def test_lessons(self):
        with urlopen(self.url+'/api/lessons') as r:
            self.assertEqual(len(json.load(r)),12)
    def test_run(self):
        req=Request(self.url+'/api/run',data=b'{"lesson":0}',headers={'Origin':self.url,'Content-Type':'application/json'})
        with urlopen(req) as r:
            self.assertIn('Hello, Python!',json.load(r)['output'])
    def test_cross_origin_denied(self):
        req=Request(self.url+'/api/run',data=b'{"lesson":0}',headers={'Origin':'http://example.com'})
        with self.assertRaises(HTTPError) as err:
            urlopen(req)
        self.assertEqual(err.exception.code,403)
    def test_invalid_request_denied(self):
        req=Request(self.url+'/api/run',data=b'{"lesson":"print(1)"}',headers={'Origin':self.url})
        with self.assertRaises(HTTPError) as err:
            urlopen(req)
        self.assertEqual(err.exception.code,400)


class TestPractice(unittest.TestCase):
    def test_all_suggested_solutions(self):
        expected = ['Hello, Alan!', '125', 'Stock available', 'Amigo', '14', 'My Python notes', 'Blue Study: £80', '5.0', '160', 'GBP', 'Open the Python Academy.', '£240']
        for i, (lesson, wanted) in enumerate(zip(LESSONS, expected)):
            with self.subTest(lesson=i+1):
                result=run_practice(lesson['solution'])
                self.assertTrue(result['ok'], result['error'])
                self.assertIn(wanted, result['output'])
    def test_editable_code(self):
        result=run_practice('print(200 - 35 - 40)')
        self.assertTrue(result['ok'])
        self.assertEqual(result['output'].strip(),'125')
    def test_input(self):
        result=run_practice('print("Hello", input())','Alan\n')
        self.assertTrue(result['ok'])
        self.assertEqual(result['output'].strip(),'Hello Alan')
    def test_syntax_error(self):
        result=run_practice('print(')
        self.assertFalse(result['ok'])
        self.assertIn('SyntaxError',result['error'])
    def test_timeout(self):
        result=run_practice('while True: pass')
        self.assertFalse(result['ok'])
        self.assertIn('Time limit',result['error'])
    def test_output_limit(self):
        result=run_practice('print("a"*70000)')
        self.assertFalse(result['ok'])
        self.assertLessEqual(len(result['output']),64000)
        self.assertIn('Output limit',result['error'])
    def test_invalid_code(self):
        for code in ['',None,'x'*16001]:
            with self.assertRaises(ValueError):
                run_practice(code)
    def test_fresh_process(self):
        self.assertTrue(run_practice('x=5')['ok'])
        self.assertIn('NameError',run_practice('print(x)')['error'])

class TestPracticeHTTP(unittest.TestCase):
    setUpClass = classmethod(TestHTTP.setUpClass.__func__)
    tearDownClass = classmethod(TestHTTP.tearDownClass.__func__)
    def practice(self, token='test-token', trusted=True, origin=None):
        data=json.dumps({'code':'print(42)','trusted':trusted}).encode()
        return Request(self.url+'/api/practice',data=data,headers={'Origin':origin or self.url,'X-Academy-Token':token,'Content-Type':'application/json'})
    def test_editor_configuration(self):
        with urlopen(self.url+'/api/editor') as r:
            self.assertEqual(json.load(r),{'enabled':True,'token':'test-token'})
    def test_practice_endpoint(self):
        with urlopen(self.practice()) as r:
            self.assertEqual(json.load(r)['output'].strip(),'42')
    def test_practice_requires_token(self):
        with self.assertRaises(HTTPError) as err:
            urlopen(self.practice(token='wrong'))
        self.assertEqual(err.exception.code,403)
    def test_practice_requires_trust(self):
        with self.assertRaises(HTTPError) as err:
            urlopen(self.practice(trusted=False))
        self.assertEqual(err.exception.code,400)
    def test_practice_rejects_other_origin(self):
        with self.assertRaises(HTTPError) as err:
            urlopen(self.practice(origin='http://example.com'))
        self.assertEqual(err.exception.code,403)
    def test_editor_disabled(self):
        self.server.editor_token=''
        try:
            with self.assertRaises(HTTPError) as err:
                urlopen(self.practice())
            self.assertEqual(err.exception.code,403)
        finally:
            self.server.editor_token='test-token'
