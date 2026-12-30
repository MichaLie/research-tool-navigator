"""Guard the three ways a researcher can use the same release."""
import hashlib
import json
from pathlib import Path
import re
import unittest
import zipfile


class OneLink(unittest.TestCase):
    def test_agent_browser_archive(self):
        root = Path(__file__).resolve().parents[1]
        docs = root / 'docs'
        kit = root / 'navigator'
        digest = re.search(r'id="browser-link" href="search/([a-f0-9]{64})/', (docs/'index.html').read_text())[1]
        folder = docs / 'search' / digest
        html = (folder/'Explore.html').read_bytes()
        files = {f.relative_to(kit).as_posix(): f.read_bytes() for f in kit.rglob('*') if f.is_file() and not f.name.startswith('.')}
        self.assertIn('AGENTS.md', files)
        self.assertIn('scripts/navigate.cjs', files)
        self.assertEqual(hashlib.sha256(html).hexdigest(), digest)
        page = html.decode()
        embedded = re.search(r'id="catalogue">(.+?)</script>', page, re.S)[1]
        data = json.loads(files['output/catalogue.json'])
        self.assertEqual(json.loads(embedded), data)
        self.assertEqual(json.loads(files['output/concepts.json'])['source'], data['pilot']['manifest'])
        self.assertEqual(json.loads((folder/'release.json').read_text())['catalogue_manifest'], data['pilot']['manifest'])
        for key in files:
            if key.startswith('src/'):
                self.assertIn(files[key].decode(), page, key)
        with zipfile.ZipFile(docs/'Try_Navigator.zip') as archive:
            prefix = 'Try_Navigator/'
            self.assertEqual(len(set(archive.namelist())), len(archive.namelist()))
            expected = {'prototype/'+k: v for k, v in files.items()}
            expected['prototype/output/Explore.html'] = html
            expected['Try.md'] = (docs/'OFFLINE.md').read_bytes()
            expected['Navigator_example.md'] = archive.read(prefix+'Navigator_example.md')
            self.assertEqual(set(archive.namelist()), {prefix+k for k in expected} | {prefix+'SHA256SUMS'})
            sums = archive.read(prefix+'SHA256SUMS').decode().splitlines()
            self.assertCountEqual(sums, [hashlib.sha256(data).hexdigest()+'  '+key for key, data in expected.items()])
            for key, data in expected.items():
                self.assertTrue(archive.read(prefix+key) == data, key)
