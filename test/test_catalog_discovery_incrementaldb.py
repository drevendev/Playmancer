import io
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from scripts import incrementaldb_discovery as db

GAME = db.ORIGIN + "/game/"
OUTSIDE = '<a href="https://store.steampowered.com/app/1234/">Other game</a>'


def sitemap(*urls):
    entries = "".join(f"<url><loc>{url}</loc><lastmod>ignored</lastmod></url>" for url in urls)
    return f'<urlset xmlns="{db.NS[1:-1]}">{entries}</urlset>'


def page(*links):
    anchors = "".join(f'<a href="{link}"><div><img src="logo"><br>Store</div></a>' for link in links)
    return OUTSIDE + '<div class="gd-section gd-section-links"><div>' + anchors + "</div></div>" + OUTSIDE


class IncrementalDB(unittest.TestCase):
    def test_list_filters_and_orders_only_canonical_game_urls(self):
        self.assertEqual(db.game_urls(sitemap(GAME + "-a", GAME + "-", GAME + "a")), [GAME + "-a", GAME + "a"])
        xml = sitemap(GAME + "z", GAME + "a_b-1", GAME + "z", GAME, "", GAME + "z?x=1",
                      GAME + "../x", GAME + "a/b", GAME + "z#id", GAME + "%2f", GAME + "X",
                      db.ORIGIN + "/community/game/z", "https://example.com/game/a")
        self.assertEqual(db.game_urls(xml), [GAME + "a_b-1", GAME + "z"])
        self.assertEqual(db.discover({db.SITEMAP: xml}.__getitem__), {
            "scope": "UNREVIEWED_DISCOVERY_ONLY", "total": 2,
            "games": [{"url": GAME + "a_b-1"}, {"url": GAME + "z"}]})

    def test_store_ids_are_canonical_and_scoped(self):
        html = page("https://store.steampowered.com/app/100/Game_Name/?utm_source=test",
                    "https://store.steampowered.com/app/100/",
                    "https://abc.itch.io/demo-game/?x=1",
                    "https://play.google.com/store/apps/details?gl=US&amp;id=com.Example_game&amp;hl=en")
        self.assertEqual(db.page_stores(html), [
            {"store": "googleplay", "id": "com.Example_game",
             "url": "https://play.google.com/store/apps/details?id=com.Example_game"},
            {"store": "itch", "id": "abc.itch.io/demo-game", "url": "https://abc.itch.io/demo-game"},
            {"store": "steam", "id": "100", "url": "https://store.steampowered.com/app/100"}])

    def test_exact_batch_must_be_present_before_any_page_is_read(self):
        pages = {db.SITEMAP: sitemap(GAME + "b", GAME + "-a"), GAME + "-a": page(), GAME + "b": page()}
        games = db.discover(pages.__getitem__, slugs=["b", "-a"])["games"]
        self.assertEqual([game["identity"]["id"] for game in games], ["b", "-a"])
        for slugs in [[], ["b"] * 2, ["a", "missing"], ["b", "missing"],
                      ["../a"], [str(i) for i in range(11)]]:
            with self.assertRaises(ValueError):
                db.discover({db.SITEMAP: pages[db.SITEMAP]}.__getitem__, slugs=slugs)

    def test_other_urls_and_other_sections_are_ignored(self):
        self.assertEqual(db.page_stores(page(
            "https://store.steampowered.com.evil.example/app/1", "https://user@store.steampowered.com/app/1",
            "https://store.steampowered.com/bundle/2", "https://store.steampowered.com/app/1/%2e%2e",
            "https://store.steampowered.com/app/0", "https://store.steampowered.com/app/1/foo/bar",
            "https://a.itch.io/a/b", "http://a.itch.io/a", "https://a.itch.io:443/a",
            "https://play.google.com/store/apps/details?id=a.b&amp;id=c.d",
            "https://play.google.com/store/apps/details?id=invalid")), [])

    def test_bad_inputs_produce_no_candidates(self):
        for xml in ["<urlset/>", sitemap(""), "<!DOCTYPE urlset>" + sitemap(GAME + "ok")]:
            with self.assertRaises(ValueError):
                db.game_urls(xml)
        for html in [OUTSIDE, '<div class="gd-section-links">', '<section class="gd-section-links"></div>']:
            with self.assertRaises(ValueError):
                db.page_stores(html)
        for raw in [b"1234", b"\xff"]:
            with self.assertRaises(ValueError):
                db.bounded_text(io.BytesIO(raw), 3)
        self.assertEqual(db.bounded_text(io.BytesIO(b"123"), 3), "123")

    def test_offline_cli_replays_only_requested_slice(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp)
            (path / "map.xml").write_text(sitemap(GAME + "c", GAME + "a", GAME + "b"))
            (path / "b.html").write_text(page("https://example.itch.io/sample"))
            output = subprocess.check_output([
                sys.executable, db.__file__, "--sitemap", str(path / "map.xml"),
                "--pages", temp, "--limit", "1", "--offset", "1"])
            self.assertEqual(json.loads(output), {
                "scope": "UNREVIEWED_DISCOVERY_ONLY", "total": 3,
                "games": [{
                    "identity": {"provider": "incrementaldb", "id": "b",
                                 "reference": GAME + "b", "redirectQids": []},
                    "name": None, "reviewedBaseGame": False, "releaseEvidence": None,
                    "stores": [{"store": "itch", "url": "https://example.itch.io/sample",
                                "id": "example.itch.io/sample"}]}]})

    @patch.object(db.time, "sleep")
    @patch.object(db, "fetch")
    def test_robots_and_pacing_before_bounded_requests(self, fetch, sleep):
        for offset, limit in [(-1, 1), (0, 0), (0, 11), (1, None)]:
            with self.assertRaises(ValueError):
                db.discover(None, offset, limit)
        fetch.assert_not_called()
        fetch.side_effect = ["User-agent: *\nCrawl-delay: 5\nDisallow: /game/b",
                             sitemap(GAME + "a", GAME + "b"), page()]
        with self.assertRaisesRegex(ValueError, "robots"):
            db.discover(None, 0, 2)
        self.assertEqual([call.args[0] for call in fetch.call_args_list],
                         [db.ORIGIN + "/robots.txt", db.SITEMAP, GAME + "a"])
        self.assertEqual([call.args[0] for call in sleep.call_args_list], [5, 5])

    def test_only_intended_origin_and_no_redirects(self):
        with self.assertRaises(ValueError):
            db.fetch("https://example.com/game/not-here", 100)
        with self.assertRaises(ValueError):
            db.NoRedirect().redirect_request(None, None, 302, None, {}, "https://example.com")
