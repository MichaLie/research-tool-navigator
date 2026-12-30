"""The two local guide links must refer to the same tested search snapshot."""
from pathlib import Path
import hashlib
from html.parser import HTMLParser
import json
import unittest
import zipfile


class GuideLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = {}

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == 'a' and 'id' in attributes:
            self.links[attributes['id']] = attributes.get('href')


class GuideSearchReleaseTests(unittest.TestCase):
    def test_browser_and_agent_use_the_same_search(self):
        docs = Path(__file__).resolve().parents[1] / 'docs'
        html = (docs/'index.html').read_text(encoding='utf-8')
        page = GuideLinks()
        page.feed(html)
        self.assertEqual(page.links['agent-link'], '#agent')
        self.assertIn('href="Try_Navigator.zip" download', html)
        self.assertIn('src="compass.svg"', html)
        entry = (docs/page.links['browser-link']).resolve()
        self.assertTrue(entry.is_relative_to(docs/'search'))
        identity = hashlib.sha256(entry.read_bytes()).hexdigest()
        self.assertEqual(identity, entry.parent.name)
        release = json.loads((entry.parent/'release.json').read_text())
        self.assertEqual(identity, release['explorer_sha256'])
        with zipfile.ZipFile(docs/'Try_Navigator.zip') as archive:
            self.assertIsNone(archive.testzip())
            prefix = 'Try_Navigator/prototype/'
            self.assertIn(prefix+'AGENTS.md', archive.namelist())
            self.assertIn(prefix+'scripts/navigate.cjs', archive.namelist())
            self.assertEqual(entry.read_bytes(), archive.read(prefix+'output/Explore.html'))
