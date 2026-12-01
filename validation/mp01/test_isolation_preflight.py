import tempfile
import unittest
from pathlib import Path
from isolation_preflight import check, LOCAL_URL

class IsolationTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        (self.root / 'package.json').write_text('{}')
        self.env = {'SUPABASE_URL': LOCAL_URL, 'VITE_SUPABASE_URL': LOCAL_URL}

    def test_clean(self):
        self.assertEqual(check(self.root, self.env), [])

    def test_missing_url(self):
        del self.env['SUPABASE_URL']
        self.assertTrue(check(self.root, self.env))

    def test_external_urls(self):
        for url in ['https://example.supabase.co', 'http://localhost:54321', 'http://127.0.0.1:54321@evil.example', 'http://127.0.0.1:54321/']:
            with self.subTest(url=url):
                self.assertTrue(check(self.root, dict(self.env, VITE_SUPABASE_URL=url)))

    def test_credentials(self):
        for key in ['SUPABASE_SERVICE_ROLE_KEY', 'LOVABLE_API_KEY', 'PAYPAL_CLIENT_SECRET', 'GROQ_API_KEY', 'GITHUB_TOKEN']:
            with self.subTest(key=key):
                self.assertTrue(check(self.root, dict(self.env, **{key: 'synthetic'})))

    def test_dotenv(self):
        (self.root / '.env.local').write_text('SUPABASE_URL=example')
        self.assertTrue(check(self.root, self.env))

    def test_example(self):
        p = self.root / '.env.example'
        p.write_text('# names only\nSUPABASE_URL=\n')
        self.assertFalse(check(self.root, self.env))
        p.write_text('SUPABASE_URL=example\n')
        self.assertTrue(check(self.root, self.env))

    def test_symlink(self):
        target = self.root / 'other'
        target.write_text('SUPABASE_URL=\n')
        (self.root / '.env.example').symlink_to(target)
        self.assertTrue(check(self.root, self.env))

if __name__ == '__main__':
    unittest.main()
