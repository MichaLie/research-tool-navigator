"""Keep the two entry points usable without a server or external assets."""

import json
from html.parser import HTMLParser
from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"


class OrientationPage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.elements = []
        self.opening = []
        self.in_opening = False
        self.prompt = []
        self.in_prompt = False

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        self.elements.append((tag, attributes))
        if attributes.get("id") == "headline":
            self.in_opening = True
        if attributes.get("id") == "start":
            self.in_opening = False
        if attributes.get("id") == "starter":
            self.in_prompt = True

    def handle_data(self, data):
        if self.in_opening:
            self.opening.append(data)
        if self.in_prompt:
            self.prompt.append(data)

    def handle_endtag(self, tag):
        if tag == "code":
            self.in_prompt = False


class OrientationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.page = OrientationPage()
        cls.page.feed((DOCS / "index.html").read_text(encoding="utf-8"))
        cls.page.close()

    def test_shared_opening_and_guide_link(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        title, principle, purpose, explanation, start, _ = readme.split("\n\n", 5)
        self.assertEqual(title, "# Research Tool Navigator")
        self.assertEqual(principle, "### ELIXIR-connected, scientifically impartial and researcher-led.")
        opening = " ".join((title[2:], principle[4:], purpose.strip("*"), explanation))
        self.assertEqual(" ".join(opening.split()), " ".join("".join(self.page.opening).split()))
        self.assertIn("](https://michalie.github.io/research-tool-navigator/)", start)

    def test_same_starter_in_readme_and_page(self):
        message = "".join(self.page.prompt).strip()
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        self.assertIn("https://github.com/MichaLie/research-tool-navigator", message)
        self.assertIn("AGENTS.md", message)
        self.assertIn("```text\n" + message + "\n```", readme)

    def test_first_visit_and_worked_example_without_an_agent(self):
        guide = (DOCS / "index.html").read_text(encoding="utf-8")
        first_use = guide.split('id="first-use">', 1)[1].split("</details>", 1)[0]
        self.assertIn("https://michalie.github.io/#main", first_use)
        self.assertIn('href="als-example.html"', first_use)
        self.assertIn("may process the chat remotely", guide.split('id="prompt"')[0])
        html = (DOCS / "als-example.html").read_text(encoding="utf-8")
        self.assertIn("No patient records", html)
        self.assertIn("researcher’s decision", html)
        self.assertIn("DESeq2", html)
        self.assertIn("edgeR", html)
        self.assertIn("DE-Rigor-Agent", html)
        self.assertNotIn("<script", html)
        for doc in (guide, html):
            page = OrientationPage()
            page.feed(doc)
            self.assertTrue(any(
                tag == "a" and attrs.get("href") == "als-example.pdf" and "download" in attrs
                for tag, attrs in page.elements
            ))
            for _, attrs in page.elements:
                url = attrs.get("href") or attrs.get("src")
                if url and not url.startswith(("#", "https:", "mailto:")):
                    self.assertTrue((DOCS / url.split("#")[0]).is_file(), url)
        pdf = (DOCS / "als-example.pdf").read_bytes()
        self.assertTrue(pdf.startswith(b"%PDF-") and pdf.rstrip().endswith(b"%%EOF"))

    def test_documented_example_uses_a_synthetic_fixture(self):
        profile = json.loads((ROOT / "evals" / "als-example.json").read_text(encoding="utf-8"))
        self.assertIs(profile["contains_real_data"], False)
        self.assertIs(profile["contains_secrets"], False)
        self.assertEqual(profile["constraints"]["processing_scope"], "institution_only")
        self.assertEqual(profile["constraints"]["account_scope"], "no_external_accounts")
        self.assertEqual(profile["search"]["candidate_names"], ["DESeq2", "edgeR"])

    def test_navigation_and_controls_have_targets(self):
        ids = [attrs["id"] for _, attrs in self.page.elements if attrs.get("id")]
        self.assertEqual(len(ids), len(set(ids)))
        for _, attrs in self.page.elements:
            href = attrs.get("href", "")
            if href.startswith("#"):
                self.assertIn(href[1:], ids)
            for key in ("aria-controls", "aria-labelledby"):
                for target in attrs.get(key, "").split():
                    self.assertIn(target, ids)

    def test_name_examples_link_to_both_records_and_the_review_notice(self):
        sections = {key: (DOCS / "index.html").read_text(encoding="utf-8").split(
            f'<article id="{key}">', 1)[1].split("</article>", 1)[0] for key in ("shared-name", "under-review")}
        self.assertIn("bio-foundation-models-wiki/#bfm-storm", sections["shared-name"])
        self.assertIn("autonomous-stem-agents-wiki/#asa-storm-stanford-oval", sections["shared-name"])
        self.assertIn("bio-foundation-models-wiki/#bfm-longevitybench", sections["under-review"])
        controls = {attrs.get("aria-controls") for tag, attrs in self.page.elements if tag == "button"}
        self.assertTrue(set(sections).issubset(controls))
        links = {attrs.get("href") for tag, attrs in self.page.elements if tag == "a"}
        for path in ["bio-foundation-models-wiki/", "autonomous-stem-agents-wiki/", "research-coding-agents-wiki/",
                     "life-science-benchmarks/", "agent-risk-atlas/#B1"]:
            self.assertIn("https://michalie.github.io/" + path, links)

    def test_page_uses_local_assets_and_has_no_submission_form(self):
        for tag, attrs in self.page.elements:
            self.assertNotIn(tag, {"form", "input", "textarea", "iframe"})
            url = attrs.get("href") if tag == "link" else attrs.get("src")
            if url:
                asset = (DOCS / url).resolve()
                self.assertTrue(asset.is_relative_to(DOCS) and asset.is_file(), url)
