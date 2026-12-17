import json
import threading
import unittest
from urllib.request import urlopen, Request
from urllib.error import HTTPError
from http.server import ThreadingHTTPServer
from app import Handler, run_example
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
        cls.thread=threading.Thread(target=cls.server.serve_forever,daemon=True)
        cls.thread.start()
        cls.url=f'http://127.0.0.1:{cls.server.server_port}'
    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown();cls.server.server_close();cls.thread.join()
    def test_assets(self):
        for path in ['/','/handbook.html','/app.js','/style.css']:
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
