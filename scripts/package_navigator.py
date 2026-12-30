"""Stage the public, offline and browser versions in local checkouts only."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
FILES = (
    "AGENTS.md", "CLAUDE.md", "LICENSE-CODE", "LICENSE-CONTENT.md",
    "output/catalogue.json", "output/concepts.json", "scripts/evidence.cjs",
    "scripts/find.cjs", "scripts/navigate.cjs", "src/choices.js", "src/intent.js",
    "src/jobs.js", "src/orientation.js", "src/presentation.js", "src/model_location.js",
    "src/rank.js", "src/steps.js",
)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def require(ok, message):
    if not ok:
        raise ValueError(message)


def make_zip(files):
    entries = dict(files)
    entries["SHA256SUMS"] = "".join(f"{sha(v)}  {k}\n" for k, v in files.items()).encode()
    output = io.BytesIO()
    with zipfile.ZipFile(output, "w") as archive:
        for key, value in entries.items():
            f = zipfile.ZipInfo("Try_Navigator/" + key)
            f.compress_type = zipfile.ZIP_DEFLATED
            f.external_attr = 0o644 << 16
            archive.writestr(f, value)
    return output.getvalue()


def package(candidate, portal, report, draft):
    read = lambda name: json.loads((candidate / name).read_bytes())
    checks = json.loads(report.read_bytes())
    require(draft or checks["checkedForRelease"], "Use the full release check before packaging a release")
    hashes = read("sha256.json")

    def get(name):
        p = candidate / name
        require(not p.is_symlink() and p.resolve().is_relative_to(candidate), name)
        data = p.read_bytes()
        require(hashes[name] == sha(data), "Candidate drift in " + name)
        return data

    delta = json.loads(get("changes.json"))
    require(delta["status"] == "staged" and not delta["pending"], "Incomplete review")
    require(delta["engineDigest"] == checks["engineDigest"], "Different engine")
    pack = json.loads(get("output/catalogue.json"))
    lock = sha((portal / "child_catalogs.lock.json").read_bytes())
    require(checks["lock"] == delta["target"] == lock, "Portal inputs changed")
    require(pack["pilot"]["manifest"] == checks["manifest"] == read("output/concepts.json")["source"],
            "Mismatched browser, agent or concept build")
    runtime = {name: get(name) for name in FILES}
    html = get("output/Explore.html")
    digest = sha(html)
    meta = dict(portal_lock=lock, explorer_sha256=digest, catalogue_manifest=checks["manifest"])
    site = DOCS / "search" / digest
    guide = DOCS / "index.html"
    entry = portal / "index.html"
    old = re.search(r'id="browser-link" href="search/([a-f0-9]{64})/Explore.html"', guide.read_text())
    require(old and old[1] in entry.read_text(), "Start with a matching guide and Portal")
    require('data-lock="' + lock + '"' in entry.read_text(), "Synchronize Portal data first")
    example = subprocess.check_output(
        ["node", "scripts/navigate.cjs", "Human scRNA-seq cell embeddings", "--preview", "--per", "2"],
        cwd=candidate)
    offline = {"Try.md": (DOCS / "OFFLINE.md").read_bytes(), "Navigator_example.md": example}
    offline.update({"prototype/" + k: v for k, v in runtime.items()})
    offline["prototype/output/Explore.html"] = html
    archive = make_zip(offline)
    public = {"Explore.html": html, "release.json": (json.dumps(meta, indent=2) + "\n").encode(),
              **{name: runtime[name] for name in ("LICENSE-CODE", "LICENSE-CONTENT.md")}}
    for key, value in public.items():
        path = site / key
        require(not path.exists() or path.read_bytes() == value, "Versioned file differs: " + key)
    site.mkdir(parents=True, exist_ok=True)
    for name, value in public.items():
        (site / name).write_bytes(value)
    for name, value in runtime.items():
        path = ROOT / "navigator" / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(value)
    (DOCS / "Try_Navigator.zip").write_bytes(archive)
    for path in (guide, entry):
        path.write_text(path.read_text().replace(old[1], digest))
    print(json.dumps({**meta, "download": sha(archive), "draft": draft}, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("candidate", type=Path)
    parser.add_argument("portal", type=Path)
    parser.add_argument("check_report", type=Path)
    parser.add_argument("--draft", action="store_true", help="Local tests only. No release approval.")
    args = parser.parse_args()
    package(args.candidate.resolve(), args.portal.resolve(), args.check_report, args.draft)
