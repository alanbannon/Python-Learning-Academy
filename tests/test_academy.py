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
        for path in ['/','/handbook.html','/app.js','/editor.js','/tutor.js','/narration.js','/style.css']:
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


class TestAssessment(unittest.TestCase):
    def test_all_solutions_pass(self):
        from academy.assessment import assess, public_rules
        self.assertEqual(len(public_rules()),len(LESSONS))
        for i, lesson in enumerate(LESSONS):
            with self.subTest(lesson=i+1):
                result=assess(i,lesson['solution'])
                self.assertEqual(result['assessment']['score'],3,result)
    def test_wrong_result(self):
        from academy.assessment import assess
        result=assess(1,'print(200-35-30)')
        self.assertEqual(result['assessment']['score'],2)
        self.assertFalse(result['assessment']['passed'])
    def test_hardcoded_output_without_technique(self):
        from academy.assessment import assess
        result=assess(1,'print(125)')
        self.assertEqual(result['assessment']['score'],2)
    def test_correct_alternative(self):
        from academy.assessment import assess
        self.assertTrue(assess(1,'print("Profit: £%.2f" % (200-35-40))')['assessment']['passed'])
    def test_syntax_error(self):
        from academy.assessment import assess
        self.assertEqual(assess(1,'print(')['assessment']['score'],0)
    def test_wrong_numeric_suffix(self):
        from academy.assessment import matches
        for value in ['1125','1250','-125','125.5']:
            self.assertFalse(matches(value,'125'),value)
    def test_invalid_lesson(self):
        from academy.assessment import assess
        for i in [-1,12,True,'1']:
            with self.assertRaises(ValueError):
                assess(i,'print(125)')

class TestAssessmentHTTP(unittest.TestCase):
    setUpClass = classmethod(TestHTTP.setUpClass.__func__)
    tearDownClass = classmethod(TestHTTP.tearDownClass.__func__)
    def request(self,token='test-token',trusted=True,origin=None,lesson=1):
        body=json.dumps({'lesson':lesson,'code':'print(200-35-40)','trusted':trusted}).encode()
        return Request(self.url+'/api/assess',data=body,headers={'Origin':origin or self.url,'X-Academy-Token':token,'Content-Type':'application/json'})
    def test_grade(self):
        with urlopen(self.request()) as r:
            self.assertTrue(json.load(r)['assessment']['passed'])
    def test_marking_criteria(self):
        with urlopen(self.url+'/api/lessons') as r:
            self.assertTrue(all(l['assessment']['criteria'] for l in json.load(r)))
    def test_missing_token(self):
        with self.assertRaises(HTTPError) as e: urlopen(self.request(token=''))
        self.assertEqual(e.exception.code,403)
    def test_missing_trust(self):
        with self.assertRaises(HTTPError) as e: urlopen(self.request(trusted=False))
        self.assertEqual(e.exception.code,400)
    def test_cross_origin(self):
        with self.assertRaises(HTTPError) as e: urlopen(self.request(origin='https://example.com'))
        self.assertEqual(e.exception.code,403)
    def test_bad_lesson(self):
        with self.assertRaises(HTTPError) as e: urlopen(self.request(lesson=12))
        self.assertEqual(e.exception.code,400)


class TestTutor(unittest.TestCase):
    def test_all_lesson_hints(self):
        from academy.tutor import local_tutor
        for i in range(12):
            self.assertIn('Marking criteria',local_tutor(i,'hint'))
    def test_static_syntax(self):
        from academy.tutor import local_tutor
        self.assertIn('SyntaxError',local_tutor(0,'review','print('))
    def test_runtime_error(self):
        from academy.tutor import local_tutor
        self.assertIn('defined',local_tutor(0,'debug','print(x)','Traceback\nNameError: name x is not defined'))
    def test_free_question(self):
        from academy.tutor import local_tutor
        self.assertIn('refers to a value',local_tutor(0,'question',question='What is a variable?'))
        self.assertIn('does not understand',local_tutor(0,'question',question='What about metaclasses?'))
    def test_invalid_requests(self):
        from academy.tutor import local_tutor
        for args in [(12,'hint'),(True,'hint'),(0,'invalid'),(0,'question')]:
            with self.assertRaises(ValueError): local_tutor(*args)
    def test_no_execution(self):
        from academy.tutor import local_tutor
        self.assertIn('parse',local_tutor(0,'review','raise RuntimeError("Do not run me")'))
    def test_online_consent(self):
        from academy.tutor import online_tutor
        with self.assertRaises(ValueError): online_tutor(0,'hint',consent=False)
    def test_online_mock(self):
        import os
        from unittest.mock import patch, MagicMock
        from academy.tutor import online_tutor
        response=MagicMock()
        response.__enter__.return_value.read.return_value=json.dumps({'status':'completed','output':[{'type':'message','content':[{'type':'output_text','text':'Use print().'}]}]}).encode()
        with patch.dict(os.environ,{'ACADEMY_OPENAI_API_KEY':'test-only','ACADEMY_OPENAI_MODEL':'mock-model'}), patch('academy.tutor.urlopen',return_value=response) as call:
            self.assertEqual(online_tutor(0,'hint',consent=True),'Use print().')
            req=call.call_args.args[0]
            self.assertEqual(req.full_url,'https://api.openai.com/v1/responses')
            self.assertFalse(json.loads(req.data)['store'])
    def test_key_not_inherited(self):
        import os
        from unittest.mock import patch
        with patch.dict(os.environ,{'ACADEMY_OPENAI_API_KEY':'test-only'}):
            result=run_practice('import os\nprint(os.getenv("ACADEMY_OPENAI_API_KEY"))')
            self.assertEqual(result['output'].strip(),'None')

class TestTutorHTTP(unittest.TestCase):
    setUpClass=classmethod(TestHTTP.setUpClass.__func__)
    tearDownClass=classmethod(TestHTTP.tearDownClass.__func__)
    def request(self,provider='offline',origin=None,token='test-token',consent=False):
        return Request(self.url+'/api/tutor',data=json.dumps({'lesson':0,'mode':'hint','provider':provider,'consent':consent}).encode(),headers={'Origin':origin or self.url,'X-Academy-Token':token,'Content-Type':'application/json'})
    def test_offline_endpoint(self):
        with urlopen(self.request()) as r:
            self.assertIn('starting hint',json.load(r)['answer'])
    def test_cross_origin(self):
        with self.assertRaises(HTTPError) as e: urlopen(self.request(origin='https://example.com'))
        self.assertEqual(e.exception.code,403)
    def test_online_requires_token(self):
        with self.assertRaises(HTTPError) as e: urlopen(self.request(provider='online',token='',consent=True))
        self.assertEqual(e.exception.code,403)
    def test_online_requires_consent(self):
        with self.assertRaises(HTTPError) as e: urlopen(self.request(provider='online'))
        self.assertEqual(e.exception.code,400)

class TestNarrationRelease(unittest.TestCase):
    setUpClass=classmethod(TestHTTP.setUpClass.__func__)
    tearDownClass=classmethod(TestHTTP.tearDownClass.__func__)
    def test_status(self):
        with urlopen(self.url+'/api/status') as r:
            info=json.load(r)
            self.assertEqual(info['version'],'3.0')
            self.assertEqual(info['lesson_count'],12)
            self.assertTrue(info['assessment_available'])
            self.assertTrue(info['editor_enabled'])
    def test_narration_asset(self):
        with urlopen(self.url+'/narration.js') as r:
            self.assertIn(b'mountNarration',r.read())


class TestDevelopmentLab(unittest.TestCase):
    setUpClass=classmethod(TestHTTP.setUpClass.__func__)
    tearDownClass=classmethod(TestHTTP.tearDownClass.__func__)
    def test_lab_assets(self):
        for path in ['/lab.html','/lab-data.js','/lab.js']:
            with urlopen(self.url+path) as response:
                self.assertEqual(response.status,200)
                self.assertTrue(response.read())
    def test_workshop_download(self):
        from zipfile import ZipFile
        from io import BytesIO
        with urlopen(self.url+'/downloads/art-profit.zip') as response:
            self.assertEqual(response.headers.get_content_type(),'application/zip')
            self.assertIn('attachment',response.headers['Content-Disposition'])
            with ZipFile(BytesIO(response.read())) as archive:
                self.assertEqual(set(archive.namelist()),{'README.md','profit.py','main.py','test_profit.py'})
                self.assertIsNone(archive.testzip())
    def test_workshop_unit_tests(self):
        import subprocess, sys
        from pathlib import Path
        folder=Path(__file__).resolve().parent.parent/'workshops'/'art_profit'
        result=subprocess.run([sys.executable,'-m','unittest','-v'],cwd=folder,capture_output=True,text=True,timeout=10)
        self.assertEqual(result.returncode,0,result.stdout+result.stderr)
    def test_all_lab_solutions(self):
        import re
        from pathlib import Path
        source=(Path(__file__).resolve().parent.parent/'academy'/'lab-data.js').read_text(encoding='utf-8')
        match=re.search(r'window\.ACADEMY_LAB_DATA\s*=\s*(\{.*\});\s*$',source,re.S)
        self.assertIsNotNone(match)
        data=json.loads(match.group(1))
        for item in data['projects']+data['debug']:
            with self.subTest(challenge=item['id']):
                result=run_practice(item['solution'])
                self.assertTrue(result['ok'],result)
                self.assertEqual(result['output'].strip(),item['expected'].strip())
        for item in data['templates']:
            with self.subTest(template=item['id']):
                compile(item['code'],item['filename'],'exec')
