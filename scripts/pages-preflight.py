#!/usr/bin/env python3
"""Fail a Pages build when the player is incomplete or has remote assets.

The source must already be built by scripts/build-demo.mjs. This tool does not
create or deploy a site and cannot substitute for live Pages verification.
"""
from __future__ import annotations

import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys


class AssetLinks(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.assets: list[str] = []
        self.has_title = False
        self.has_viewport = False
        self.script_count = 0
        self.script_modules = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attrs = dict(attrs)
        if tag == "title":
            self.has_title = True
        if tag == "meta" and attrs.get("name") == "viewport":
            self.has_viewport = True
        if tag == "script":
            self.script_count += 1
            self.script_modules += (attrs.get("type") == "module")
        if tag in ("script", "link", "img", "iframe", "video", "audio", "source"):
            for attr in ("src", "href", "srcset", "poster"):
                if attrs.get(attr):
                    self.assets.append(f"{tag}[{attr}]={attrs[attr]}")


def main() -> int:
    site = Path(sys.argv[1] if len(sys.argv) > 1 else "_site").resolve()
    index = site / "index.html"
    marker = site / ".nojekyll"
    worker = site / "bridge-worker.js"
    css = site / "player.css"
    assert site.is_dir(), f"Static output missing: {site}"
    assert index.is_file() and not index.is_symlink(), "Expected regular _site/index.html"
    assert marker.is_file() and not marker.is_symlink(), "Expected regular _site/.nojekyll"
    assert marker.stat().st_size == 0, ".nojekyll must be empty"
    assert worker.is_file() and not worker.is_symlink(), "Expected regular same-origin bridge-worker.js"
    assert worker.stat().st_size < 40_000, "Bridge worker exceeds bounded static asset budget"
    assert css.is_file() and not css.is_symlink(), "Expected regular same-origin player.css"
    assert 0 < css.stat().st_size < 20_000, "Stylesheet exceeds bounded static asset budget"
    paths = {p.relative_to(site).as_posix() for p in site.rglob("*") if p.is_file()}
    assert paths == {"index.html", ".nojekyll", "bridge-worker.js", "player.css"}, f"Unexpected public build contents: {paths}"
    text = index.read_text(encoding="utf-8")
    worker_text = worker.read_text(encoding="utf-8")
    css_text = css.read_text(encoding="utf-8")
    parser = AssetLinks()
    parser.feed(text)
    revision_match = re.search(r'<meta name="playmancer-revision" content="([^"]+)">', text)
    assert revision_match and re.fullmatch(r"[0-9a-f]{40}|unpublished", revision_match.group(1)), "Invalid player publication revision"
    assert worker_text.startswith(f"// playmancer-revision:{revision_match.group(1)}\n"), "Bridge worker revision differs from player"
    assert css_text.startswith(f"/* playmancer-revision:{revision_match.group(1)} */\n"), "Stylesheet revision differs from player"
    css_trailer = re.search(r"\n/\* playmancer-stylesheet-sha256:([0-9a-f]{64}) \*/\n\Z", css_text)
    assert css_trailer and css_text.count("/* playmancer-stylesheet-sha256:") == 1, "Stylesheet terminal digest missing"
    assert hashlib.sha256(css_text[:css_trailer.start()].encode("utf-8")).hexdigest() == css_trailer.group(1), "Stylesheet terminal digest mismatch"
    assert parser.has_title and parser.has_viewport, "Missing title or responsive viewport"
    assert parser.script_count >= 1 and parser.script_modules == 1, "Expected exactly one inline module"
    assert parser.assets == ["link[href]=./player.css"], f"Unexpected or remote assets: {parser.assets}"
    assert '<link rel="stylesheet" href="./player.css">' in text, "Same-origin stylesheet link missing"
    assert not re.search(r"@import\b|url\s*\(", css_text, re.I), "Stylesheet must not load other assets"
    catalog_match = re.search(r'<meta name="playmancer-catalog" content="([^"]+)">', text)
    assert catalog_match, "Catalog version marker missing"
    if catalog_match.group(1).startswith(("wikidata-genre-pilot-", "multi-store-genre-pilot-")) or catalog_match.group(1) in ("multi-store-identity-candidate-54-2026-11-26", "multi-store-identity-candidate-58-2026-11-27", "multi-store-identity-candidate-62-2026-11-27", "multi-store-identity-candidate-66-2026-11-28", "multi-store-identity-candidate-70-2026-11-28", "multi-store-identity-candidate-74-2026-11-28", "multi-store-identity-candidate-78-2026-11-29", "multi-store-identity-candidate-84-2026-11-29", "multi-store-identity-candidate-87-2026-11-29", "multi-store-identity-candidate-90-2026-11-30", "multi-store-identity-candidate-95-2026-12-01", "multi-store-identity-candidate-101-2026-12-01", "multi-store-identity-candidate-104-2026-12-01", "multi-store-identity-candidate-107-2026-12-02", "multi-store-identity-candidate-110-2026-12-02", "multi-store-identity-candidate-112-2026-12-02", "multi-store-identity-candidate-115-2026-12-03", "multi-store-identity-candidate-116-2026-12-03", "multi-store-identity-candidate-119-2026-12-03", "multi-store-identity-candidate-121-2026-12-04", "multi-store-identity-candidate-122-2026-12-04", "multi-store-identity-candidate-125-2026-12-04", "multi-store-identity-candidate-127-2026-12-05", "multi-store-identity-alias-enrichment-127-2026-12-05", "multi-store-identity-candidate-129-2026-12-05", "multi-store-identity-candidate-131-2026-12-06", "multi-store-identity-candidate-133-2026-12-06", "multi-store-identity-candidate-134-2026-12-06", "multi-store-identity-candidate-135-2026-12-07", "multi-store-identity-candidate-137-2026-12-07", "multi-store-identity-candidate-138-2026-12-07", "multi-store-identity-candidate-140-2026-12-08", "multi-store-identity-candidate-142-2026-12-08", "multi-store-identity-candidate-144-2026-12-09", "multi-store-identity-candidate-146-2026-12-09", "multi-store-identity-candidate-148-2026-12-10", "multi-store-identity-candidate-150-2026-12-10", "multi-store-identity-candidate-151-2026-12-10", "multi-store-identity-candidate-152-2026-12-11", "multi-store-identity-candidate-155-2026-12-11", "multi-store-identity-candidate-156-2026-12-11", "multi-store-identity-candidate-157-2026-12-12", "multi-store-identity-candidate-158-2026-12-12", "multi-store-identity-candidate-159-2026-12-12", "multi-store-identity-candidate-161-2026-12-12", "multi-store-identity-candidate-162-2026-12-13", "multi-store-identity-candidate-166-2026-12-13", "multi-store-identity-candidate-168-2026-12-13", "multi-store-identity-candidate-171-2026-12-15", "multi-store-identity-candidate-174-2026-12-15", "multi-store-identity-candidate-175-2026-12-16", "multi-store-identity-candidate-177-2026-12-16", "multi-store-identity-candidate-178-2026-12-16", "multi-store-identity-candidate-181-2026-12-17", "multi-store-identity-candidate-182-2026-12-17", "multi-store-identity-candidate-183-2026-12-17", "multi-store-identity-candidate-185-2026-12-18", "multi-store-identity-candidate-186-2026-12-18", "multi-store-identity-candidate-187-2026-12-18", "multi-store-identity-candidate-189-2026-12-19", "multi-store-identity-candidate-190-2026-12-20", "multi-store-identity-candidate-191-2026-12-20", "multi-store-identity-candidate-192-2026-12-20", "multi-store-identity-candidate-194-2026-12-21", "multi-store-identity-candidate-195-2026-12-22", "multi-store-identity-candidate-196-2026-12-23", "multi-store-identity-candidate-198-2026-12-23", "multi-store-identity-candidate-200-2026-12-23", "multi-store-identity-candidate-201-2026-12-24", "multi-store-identity-candidate-203-2026-12-24", "multi-store-identity-candidate-204-2026-12-26", "multi-store-identity-candidate-206-2026-12-26", "multi-store-identity-candidate-207-2026-12-26", "multi-store-identity-candidate-208-2026-12-27", "multi-store-identity-candidate-209-2026-12-27", "multi-store-identity-candidate-210-2026-12-27", "multi-store-identity-candidate-212-2026-12-28", "multi-store-identity-candidate-213-2026-12-28", "multi-store-identity-candidate-214-2026-12-28", "multi-store-identity-candidate-216-2026-12-28", "multi-store-identity-candidate-218-2026-12-29", "multi-store-identity-candidate-220-2026-12-29", "multi-store-identity-candidate-221-2026-12-29", "multi-store-identity-candidate-223-2026-12-30", "multi-store-identity-candidate-225-2026-12-30", "multi-store-identity-candidate-235-2026-12-30", "multi-store-identity-candidate-241-2026-12-31", "multi-store-identity-candidate-246-2026-12-31", "multi-store-identity-candidate-249-2026-12-31", "multi-store-identity-candidate-252-2027-01-01", "multi-store-identity-candidate-256-2027-01-01", "multi-store-identity-candidate-260-2027-01-01", "multi-store-identity-candidate-264-2027-01-02", "multi-store-identity-candidate-267-2027-01-02"):
        assert '"kind":"real"' in text, "Real player snapshot not embedded"
        # Provenance is mandatory in the validated snapshot/footer, not the player-facing hero badge.
        assert '"id":"wikidata-cc0"' in text and "Source attribution:" in text, "Real Wikidata provenance missing"
        if catalog_match.group(1).startswith("multi-store-genre-pilot-") or catalog_match.group(1) in ("multi-store-identity-candidate-54-2026-11-26", "multi-store-identity-candidate-58-2026-11-27", "multi-store-identity-candidate-62-2026-11-27", "multi-store-identity-candidate-66-2026-11-28", "multi-store-identity-candidate-70-2026-11-28", "multi-store-identity-candidate-74-2026-11-28", "multi-store-identity-candidate-78-2026-11-29", "multi-store-identity-candidate-84-2026-11-29", "multi-store-identity-candidate-87-2026-11-29", "multi-store-identity-candidate-90-2026-11-30", "multi-store-identity-candidate-95-2026-12-01", "multi-store-identity-candidate-101-2026-12-01", "multi-store-identity-candidate-104-2026-12-01", "multi-store-identity-candidate-107-2026-12-02", "multi-store-identity-candidate-110-2026-12-02", "multi-store-identity-candidate-112-2026-12-02", "multi-store-identity-candidate-115-2026-12-03", "multi-store-identity-candidate-116-2026-12-03", "multi-store-identity-candidate-119-2026-12-03", "multi-store-identity-candidate-121-2026-12-04", "multi-store-identity-candidate-122-2026-12-04", "multi-store-identity-candidate-125-2026-12-04", "multi-store-identity-candidate-127-2026-12-05", "multi-store-identity-alias-enrichment-127-2026-12-05", "multi-store-identity-candidate-129-2026-12-05", "multi-store-identity-candidate-131-2026-12-06", "multi-store-identity-candidate-133-2026-12-06", "multi-store-identity-candidate-134-2026-12-06", "multi-store-identity-candidate-135-2026-12-07", "multi-store-identity-candidate-137-2026-12-07", "multi-store-identity-candidate-138-2026-12-07", "multi-store-identity-candidate-140-2026-12-08", "multi-store-identity-candidate-142-2026-12-08", "multi-store-identity-candidate-144-2026-12-09", "multi-store-identity-candidate-146-2026-12-09", "multi-store-identity-candidate-148-2026-12-10", "multi-store-identity-candidate-150-2026-12-10", "multi-store-identity-candidate-151-2026-12-10", "multi-store-identity-candidate-152-2026-12-11", "multi-store-identity-candidate-155-2026-12-11", "multi-store-identity-candidate-156-2026-12-11", "multi-store-identity-candidate-157-2026-12-12", "multi-store-identity-candidate-158-2026-12-12", "multi-store-identity-candidate-159-2026-12-12", "multi-store-identity-candidate-161-2026-12-12", "multi-store-identity-candidate-162-2026-12-13", "multi-store-identity-candidate-166-2026-12-13", "multi-store-identity-candidate-168-2026-12-13", "multi-store-identity-candidate-171-2026-12-15", "multi-store-identity-candidate-174-2026-12-15", "multi-store-identity-candidate-175-2026-12-16", "multi-store-identity-candidate-177-2026-12-16", "multi-store-identity-candidate-178-2026-12-16", "multi-store-identity-candidate-181-2026-12-17", "multi-store-identity-candidate-182-2026-12-17", "multi-store-identity-candidate-183-2026-12-17", "multi-store-identity-candidate-185-2026-12-18", "multi-store-identity-candidate-186-2026-12-18", "multi-store-identity-candidate-187-2026-12-18", "multi-store-identity-candidate-189-2026-12-19", "multi-store-identity-candidate-190-2026-12-20", "multi-store-identity-candidate-191-2026-12-20", "multi-store-identity-candidate-192-2026-12-20", "multi-store-identity-candidate-194-2026-12-21", "multi-store-identity-candidate-195-2026-12-22", "multi-store-identity-candidate-196-2026-12-23", "multi-store-identity-candidate-198-2026-12-23", "multi-store-identity-candidate-200-2026-12-23", "multi-store-identity-candidate-201-2026-12-24", "multi-store-identity-candidate-203-2026-12-24", "multi-store-identity-candidate-204-2026-12-26", "multi-store-identity-candidate-206-2026-12-26", "multi-store-identity-candidate-207-2026-12-26", "multi-store-identity-candidate-208-2026-12-27", "multi-store-identity-candidate-209-2026-12-27", "multi-store-identity-candidate-210-2026-12-27", "multi-store-identity-candidate-212-2026-12-28", "multi-store-identity-candidate-213-2026-12-28", "multi-store-identity-candidate-214-2026-12-28", "multi-store-identity-candidate-216-2026-12-28", "multi-store-identity-candidate-218-2026-12-29", "multi-store-identity-candidate-220-2026-12-29", "multi-store-identity-candidate-221-2026-12-29", "multi-store-identity-candidate-223-2026-12-30", "multi-store-identity-candidate-225-2026-12-30", "multi-store-identity-candidate-235-2026-12-30", "multi-store-identity-candidate-241-2026-12-31", "multi-store-identity-candidate-246-2026-12-31", "multi-store-identity-candidate-249-2026-12-31", "multi-store-identity-candidate-252-2027-01-01", "multi-store-identity-candidate-256-2027-01-01", "multi-store-identity-candidate-260-2027-01-01", "multi-store-identity-candidate-264-2027-01-02", "multi-store-identity-candidate-267-2027-01-02"):
            assert '"id":"dreven-owned"' in text, "Real owner-source provenance missing"
            for name in ("Idle Fantasy Shop", "Shadow Runner", "Hunter Adventure", "DevMatch", "Circlanoid"):
                assert name in text, "Missing Dreven Games game: " + name
            assert "https://store.steampowered.com/app/413150" in text, "Steam store URL missing"
            assert "https://drevengames.itch.io/idle-fantasy-shop" in text, "itch.io URL missing"
            assert "https://play.google.com/store/apps/details?id=com.drevengames.circlanoid" in text, "Google Play URL missing"
        assert "Stardew Valley" in text and "Terraria" in text, "Real pilot records missing"
        assert "Ember Circuit" not in text, "Synthetic authored profiles leaked into the real public payload"
    else:
        assert re.search(r"synthetic|fictional", text, re.I), "Demo provenance label missing"
    assert not re.search(r"\bfetch\s*\(|XMLHttpRequest\s*\(|sendBeacon\s*\(", text + worker_text), "Unexpected network API use"
    assert not re.search(r"\bimportScripts\s*\(|\bnew\s+WebSocket\s*\(", worker_text), "Unexpected worker network or dynamic imports"
    assert "self.onmessage =" in worker_text and "buildBridgePreview(data.input)" in worker_text, "Worker entry is incomplete"
    assert "./bridge-worker.js" in text, "Player does not refer to bundled worker asset"
    payload = {
        "status": "PASS",
        "files": sorted(paths),
        "size_bytes": len(index.read_bytes()),
        "index_sha256": hashlib.sha256(index.read_bytes()).hexdigest(),
        "worker_size_bytes": len(worker.read_bytes()),
        "css_size_bytes": len(css.read_bytes()),
        "css_sha256": hashlib.sha256(css.read_bytes()).hexdigest(),
        "worker_sha256": hashlib.sha256(worker.read_bytes()).hexdigest(),
        "scope": "LOCAL_STATIC_PAYLOAD_ONLY_NOT_DEPLOYED",
    }
    print(json.dumps(payload, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
