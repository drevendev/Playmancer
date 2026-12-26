"""Cross-check the offline index against the immutable 203-game release."""
import hashlib
import importlib.util
import json
import sqlite3
import tempfile
import unicodedata
import unittest
from contextlib import closing
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("index", ROOT / "scripts/catalog-discovery-index.py")
INDEX = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(INDEX)
CATALOG = ROOT / "examples/catalog.multistore-203.real.json"
STORES = ("steam", "googleplay", "itch")


def fold(text):
    return unicodedata.normalize("NFKC", text).casefold().strip()


class Reviewed203IndexTests(unittest.TestCase):
    def test_release_inventory_and_discovery_parity(self):
        raw = CATALOG.read_bytes()
        snapshot = json.loads(raw)
        games = sorted(snapshot["games"], key=lambda g: (fold(g["name"]), g["id"]))
        digest = hashlib.sha256(raw).hexdigest()
        self.assertEqual(len(games), 203)
        self.assertEqual(len({g["id"] for g in games}), 203)
        self.assertEqual(sum(bool(g["storeLinks"]) for g in games), 202)
        self.assertEqual(sum(len(g["storeLinks"]) for g in games), 264)
        self.assertEqual(
            [sum(any(l["store"] == s for l in g["storeLinks"]) for g in games) for s in STORES],
            [195, 38, 31],
        )

        def projected(game):
            return {"id": game["id"], "name": game["name"],
                    "storeLinks": sorted(game["storeLinks"], key=lambda link: link["store"])}

        def in_scope(game, store):
            return store == "all" or any(l["store"] == store for l in game["storeLinks"])

        with tempfile.TemporaryDirectory() as temp:
            dest = Path(temp) / "index.sqlite"
            INDEX.build(CATALOG, dest)
            with closing(sqlite3.connect(dest.resolve().as_uri() + "?mode=ro", uri=True)) as db:
                def collect(query, store, limit, expected):
                    seen, cursor = [], None
                    # A duplicate or non-progressing cursor cannot hang the suite.
                    for _ in range((len(expected) + limit - 1) // limit + 1):
                        page = INDEX.search(db, query, store, limit, cursor)
                        self.assertEqual(page["snapshotId"], snapshot["snapshotId"])
                        self.assertEqual(page["sourceSha256"], digest)
                        self.assertLessEqual(len(page["items"]), limit)
                        seen.extend(page["items"])
                        next_cursor = page["next"]
                        if next_cursor is None:
                            break
                        self.assertTrue(page["items"])
                        self.assertNotEqual(next_cursor, cursor)
                        cursor = next_cursor
                    else:
                        self.fail("Index did not terminate within the expected page budget")
                    self.assertEqual(seen, [projected(g) for g in expected])
                    self.assertEqual(len({item["id"] for item in seen}), len(seen))

                for store in ("all", *STORES):
                    expected = [g for g in games if in_scope(g, store)]
                    for limit in (1, 24, 50):
                        with self.subTest(browse=store, limit=limit):
                            collect("", store, limit, expected)
                    for query in ("Oxygen Not Included", "Don't Starve", "Democracy 3",
                                  "СТРАДАНИЯ", "VVVVVV", "80"):
                        q = fold(query)
                        expected = [
                            g for g in games if in_scope(g, store) and
                            any((q in fold(name) if len(q) >= 3 else q == fold(name))
                                for name in [g["name"], *g.get("aliases", [])])
                        ]
                        with self.subTest(query=query, store=store):
                            collect(query, store, 1, expected)

                for game in games:
                    for link in game["storeLinks"]:
                        for store in ("all", *STORES):
                            with self.subTest(game=game["id"], url=link["url"], store=store):
                                expected = [projected(game)] if store in ("all", link["store"]) else []
                                page = INDEX.search(db, link["url"], store, 1)
                                self.assertEqual(page["items"], expected)
                                self.assertIsNone(page["next"])
                                self.assertEqual(page["sourceSha256"], digest)


if __name__ == "__main__":
    unittest.main()
