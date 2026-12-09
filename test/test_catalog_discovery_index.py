import hashlib
import importlib.util
import json
import sqlite3
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("index", ROOT / "scripts/catalog-discovery-index.py")
INDEX = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(INDEX)


def game(gid, name, aliases=(), links=()):
    return {"kind":"game","id":gid,"name":name,"aliases":list(aliases),"storeLinks":[{"store":s,"url":u} for s,u in links]}


class DiscoveryIndexTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        INDEX.populate(self.db,"synthetic-test","fixture",[
            game("a","Hades",links=[("steam","https://store.steampowered.com/app/1145360")]),
            game("b","Hades II",["II"],links=[("steam","https://store.steampowered.com/app/1145350"),("googleplay","https://play.google.com/store/apps/details?id=fixture.hades2")]),
            game("c","Everlasting Summer",["Бесконечное Лето"],[("googleplay","https://play.google.com/store/apps/details?id=su.sovietgames.everlasting_summer")]),
            game("d","Echoes",links=[("itch","https://one.itch.io/echoes")]),
            game("e","Echoes",links=[("itch","https://two.itch.io/echoes")]),
            game("f","80",["Eighty",'A "quoted" title']),
            game("g","Hades II",["Hades II"]),
        ])

    def tearDown(self):
        self.db.close()

    def ids(self,query,**kw):
        return [r["id"] for r in INDEX.search(self.db,query,**kw)["items"]]

    def test_literal_names_aliases_and_short_exact(self):
        self.assertEqual(self.ids("HADES"),["a","b","g"])
        self.assertEqual(self.ids("НЕЧНОЕ"),["c"])
        self.assertEqual(self.ids('"quoted"'),["f"])
        self.assertEqual(self.ids('" OR *'),[])
        self.assertEqual(self.ids("80"),["f"])
        self.assertEqual(self.ids("Ha"),[])

    def test_exact_urls_and_store_scope(self):
        self.assertEqual(self.ids("https://store.steampowered.com/app/1145350/"),["b"])
        self.assertEqual(self.ids("https://store.steampowered.com/app/1145350",store="googleplay"),[])
        self.assertEqual(self.ids("Hades",store="steam"),["a","b"])
        self.assertEqual(self.ids("https://two.itch.io/echoes"),["e"])
        self.assertEqual(self.ids("https://three.itch.io/echoes"),[])
        self.assertEqual(self.ids("https://play.google.com/store/apps/details?id=su.sovietgames.everlasting_summer"),["c"])

    def test_keyset_stable_ties_and_bound_cursor(self):
        first = INDEX.search(self.db,"Hades",limit=2)
        self.assertEqual([x["id"] for x in first["items"]],["a","b"])
        last = INDEX.search(self.db,"Hades",limit=2,cursor=first["next"])
        self.assertEqual([x["id"] for x in last["items"]],["g"])
        self.assertIsNone(last["next"])
        for query,store in [("Echoes","all"),("Hades","steam")]:
            with self.assertRaises(ValueError):
                INDEX.search(self.db,query,store,cursor=first["next"])
        self.db.execute("UPDATE revision SET digest='other'")
        with self.assertRaises(ValueError):
            INDEX.search(self.db,"Hades",cursor=first["next"])
        with self.assertRaises(ValueError):
            INDEX.search(self.db,"",limit=51)

    def test_duplicate_store_identity_fails_and_preserves_existing_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            source, dest = Path(tmp)/"input.json", Path(tmp)/"index.sqlite"
            link = ("steam","https://store.steampowered.com/app/123")
            source.write_text(json.dumps({"kind":"real","schemaVersion":1,"snapshotId":"fixture","games":[game("x","X",links=[link]),game("y","Y",links=[link])]}))
            with self.assertRaises(sqlite3.IntegrityError):
                INDEX.build(source,dest)
            self.assertFalse(dest.exists())
            dest.write_bytes(b"keep")
            with self.assertRaises(FileExistsError):
                INDEX.build(source,dest)
            self.assertEqual(dest.read_bytes(),b"keep")

    def test_input_budget(self):
        with tempfile.TemporaryDirectory() as tmp:
            source, dest = Path(tmp)/"input.json", Path(tmp)/"index.sqlite"
            with source.open("wb") as stream:
                stream.truncate(INDEX.MAX_SOURCE_BYTES + 1)
            with self.assertRaisesRegex(ValueError,"input budget"):
                INDEX.build(source,dest)
            self.assertFalse(dest.exists())

    def test_scoped_browse_uses_store_order_and_preserves_legacy_cursors(self):
        rows = [
            game(f"g{i:03}", f"Fixture {i // 2:03}", links=[
                ("steam", f"https://store.steampowered.com/app/{1000 + i}"),
                *([("itch", f"https://fixture.itch.io/game-{i}")] if i % 100 == 0 else []),
            ])
            for i in range(300)
        ]
        with sqlite3.connect(":memory:") as current, sqlite3.connect(":memory:") as legacy:
            INDEX.populate(current, "fixture", "digest", rows)
            # Original v0 schema and data, without the new ordering column/index.
            legacy.executescript("""
                CREATE TABLE revision(snapshot TEXT NOT NULL,digest TEXT NOT NULL);
                CREATE TABLE games(id TEXT PRIMARY KEY,title TEXT NOT NULL,sort TEXT NOT NULL);
                CREATE INDEX game_order ON games(sort,id);
                CREATE TABLE links(game_id TEXT REFERENCES games(id),store TEXT NOT NULL,
                    url TEXT NOT NULL,key TEXT UNIQUE NOT NULL,PRIMARY KEY(game_id,store));
                CREATE INDEX store_scope ON links(store,game_id);
            """)
            for table, columns in [
                ("revision", "snapshot,digest"), ("games", "id,title,sort"),
                ("links", "game_id,store,url,key"),
            ]:
                values = current.execute(f"SELECT {columns} FROM {table}").fetchall()
                placeholders = ",".join("?" for _ in columns.split(","))
                legacy.executemany(f"INSERT INTO {table} VALUES ({placeholders})", values)
            self.assertEqual(current.execute("PRAGMA user_version").fetchone()[0], 3)
            for store in ("steam", "itch", "googleplay", "all"):
                cursor, seen = None, []
                while True:
                    expected = INDEX.search(legacy, "", store, 17, cursor)
                    actual = INDEX.search(current, "", store, 17, cursor)
                    self.assertEqual(actual, expected)
                    seen.extend(item["id"] for item in actual["items"])
                    cursor = expected["next"]
                    if cursor is None:
                        break
                expected_ids = [
                    row["id"] for row in rows
                    if store == "all" or any(link["store"] == store for link in row["storeLinks"])
                ]
                self.assertEqual(seen, expected_ids)
            statements = []
            current.set_trace_callback(statements.append)
            first = INDEX.search(current, "", "steam", 17)
            INDEX.search(current, "", "steam", 17, first["next"])
            current.set_trace_callback(None)
            queries = [stmt for stmt in statements if stmt.startswith("SELECT games.id,games.title,links.sort")]
            self.assertEqual(len(queries), 2)
            for query in queries:
                plan = " ".join(row[3] for row in current.execute("EXPLAIN QUERY PLAN " + query))
                self.assertIn("store_order", plan)
                self.assertNotIn("TEMP B-TREE", plan)

    def test_scoped_text_membership_uses_candidate_lookup(self):
        for version in (0, 1):
            self.db.execute(f"PRAGMA user_version={version}")
            statements = []
            self.db.set_trace_callback(statements.append)
            first = INDEX.search(self.db, "Hades", "steam", 1)
            last = INDEX.search(self.db, "Hades", "steam", 1, first["next"])
            self.assertEqual([x["id"] for x in first["items"] + last["items"]], ["a", "b"])
            self.assertIsNone(last["next"])
            self.assertEqual(len(last["items"][0]["storeLinks"]), 2)
            self.assertEqual(self.ids("II", store="steam"), ["b"])
            self.assertEqual(self.ids("II", store="itch"), [])
            self.assertEqual(self.ids("НЕЧНОЕ", store="googleplay"), ["c"])
            self.assertEqual(self.ids("Echoes", store="itch"), ["d", "e"])
            self.db.set_trace_callback(None)
            queries = [stmt for stmt in statements if stmt.startswith("SELECT id,title,sort FROM games")]
            self.assertEqual(len(queries), 6)
            for query in queries:
                plan = " ".join(row[3] for row in self.db.execute("EXPLAIN QUERY PLAN " + query))
                self.assertIn("SEARCH links", plan)
                self.assertIn("game_id=? AND store=?", plan)

    def test_ordered_trigrams_preserve_pages_and_legacy_cursors(self):
        rows = [
            game("z", "Fixture Z", ["Fixture alias", "Fixture again"], [("steam", "https://store.steampowered.com/app/1000")]),
            game("b", "Fixture A", ["Fixture also"], [("steam", "https://store.steampowered.com/app/1001"), ("itch", "https://fixture.itch.io/b")]),
            game("a", "Fixture A", ["Fixture extra"], [("itch", "https://fixture.itch.io/a")]),
            game("c", "Alpha", ["Fixture alias", "Бесконечное Лето", 'A "quoted" title', "II"]),
            game("d", "Unrelated", ["Other"]),
        ]
        with sqlite3.connect(":memory:") as current:
            INDEX.populate(current, "fixture", "digest", rows)
            self.assertEqual(current.execute("PRAGMA user_version").fetchone()[0], 3)
            for query in ("fixture", "alias", "НЕЧНОЕ", '"quoted"', '" OR *', "II", "missing", ""):
                for store in ("all", "steam", "itch", "googleplay"):
                    cursor = None
                    while True:
                        current.execute("PRAGMA user_version=1")
                        expected = INDEX.search(current, query, store, 1, cursor)
                        current.execute("PRAGMA user_version=3")
                        actual = INDEX.search(current, query, store, 1, cursor)
                        self.assertEqual(actual, expected)
                        cursor = expected["next"]
                        if cursor is None:
                            break
            broad = INDEX.search(current, "fixture", limit=50)
            self.assertEqual([x["id"] for x in broad["items"]], ["c", "a", "b", "z"])
            self.assertIsNone(broad["next"])
            between = {"binding": ["fixture", "digest", "fixture", "all"], "after": ["fixture a", "aa"]}
            self.assertEqual([x["id"] for x in INDEX.search(current, "fixture", cursor=between)["items"]], ["b", "z"])
            statements = []
            current.set_trace_callback(statements.append)
            first = INDEX.search(current, "fixture", "steam", 1)
            last = INDEX.search(current, "fixture", "steam", 1, first["next"])
            current.set_trace_callback(None)
            self.assertEqual([x["id"] for x in first["items"] + last["items"]], ["b", "z"])
            self.assertIsNone(last["next"])
            queries = [stmt for stmt in statements if stmt.startswith("SELECT games.id,games.title,games.sort FROM name_search")]
            self.assertEqual(len(queries), 2)
            for query in queries:
                plan = " ".join(row[3] for row in current.execute("EXPLAIN QUERY PLAN " + query))
                self.assertIn("VIRTUAL TABLE INDEX", plan)
                self.assertIn("SEARCH links", plan)
                self.assertNotIn("TEMP B-TREE", plan)

    def test_sparse_scope_trigrams_preserve_pages_and_bound_copies(self):
        rows = [
            game(f"g{i:06}", f"Fixture {i // 2:06}",
                 [f"Fixture alias {i:06}", "Бесконечное Лето" if i % 100 == 0 else 'A "quoted" title'],
                 [("steam", f"https://store.steampowered.com/app/{1000+i}"),
                  *([("googleplay", f"https://play.google.com/store/apps/details?id=fixture.g{i}")] if i % 100 == 0 else [])])
            for i in reversed(range(300))
        ]
        with sqlite3.connect(":memory:") as db:
            INDEX.populate(db, "fixture", "digest", rows)
            self.assertEqual(db.execute("PRAGMA user_version").fetchone()[0], 3)
            self.assertEqual(db.execute("SELECT count(*) FROM name_search_googleplay").fetchone()[0], 9)
            self.assertEqual(db.execute("SELECT count(*) FROM name_search_itch").fetchone()[0], 0)
            self.assertIsNone(db.execute("SELECT name FROM sqlite_master WHERE name='name_search_steam'").fetchone())
            # The sparse projection must preserve global rowids and every alias.
            self.assertEqual(db.execute("SELECT rowid,game_id,value FROM name_search_googleplay ORDER BY rowid").fetchall(),
                             db.execute("""SELECT rowid,game_id,value FROM name_search
                                           WHERE game_id IN (SELECT game_id FROM links WHERE store='googleplay')
                                           ORDER BY rowid""").fetchall())
            for q in ("fixture", "alias", "НЕЧНОЕ", '"quoted"', "steam", "missing", "II", "",
                      "https://store.steampowered.com/app/1000"):
                for scope in ("all", "steam", "googleplay", "itch"):
                    cursor = None
                    while True:
                        db.execute("PRAGMA user_version=2")
                        expected = INDEX.search(db, q, scope, 2 if scope == "googleplay" else 17, cursor)
                        db.execute("PRAGMA user_version=3")
                        actual = INDEX.search(db, q, scope, 2 if scope == "googleplay" else 17, cursor)
                        self.assertEqual(actual, expected)
                        cursor = expected["next"]
                        if cursor is None:
                            break
            statements = []
            db.set_trace_callback(statements.append)
            first = INDEX.search(db, "fixture", "googleplay", 2)
            last = INDEX.search(db, "fixture", "googleplay", 2, first["next"])
            db.set_trace_callback(None)
            self.assertEqual([x["id"] for x in first["items"] + last["items"]],
                             ["g000000", "g000100", "g000200"])
            self.assertIsNone(last["next"])
            queries = [stmt for stmt in statements if stmt.startswith("SELECT games.id,games.title,games.sort FROM name_search_googleplay")]
            self.assertEqual(len(queries), 2)
            for query in queries:
                plan = " ".join(row[3] for row in db.execute("EXPLAIN QUERY PLAN " + query))
                self.assertIn("VIRTUAL TABLE INDEX", plan)
                self.assertNotIn("TEMP B-TREE", plan)
                self.assertNotIn("SEARCH links", plan)
        # Exercise the absolute cap independently of the density cutoff.
        from unittest.mock import patch
        with sqlite3.connect(":memory:") as db, patch.object(INDEX, "MAX_SPARSE_NAMES", 8):
            INDEX.populate(db, "fixture", "digest", rows)
            self.assertIsNone(db.execute("SELECT name FROM sqlite_master WHERE name='name_search_googleplay'").fetchone())
            self.assertEqual(len(INDEX.search(db, "fixture", "googleplay")["items"]), 3)

    def test_sparse_projection_build_seeks_only_scoped_names(self):
        rows = [
            game(f"g{i:06}", f"Fixture {i // 2:06}",
                 [] if i % 100 == 0 else
                 [f"Alias {i:06}", "Бесконечное Лето", "Бесконечное Лето"] if i % 100 == 1 else
                 [f"Alias {i:06}"],
                 [("steam", f"https://store.steampowered.com/app/{1000+i}"),
                  *([("googleplay", f"https://play.google.com/store/apps/details?id=fixture.g{i}")]
                    if i % 100 in (0, 1, 2) else [])])
            for i in reversed(range(300))
        ]
        with sqlite3.connect(":memory:") as db:
            statements = []
            db.set_trace_callback(statements.append)
            INDEX.populate(db, "fixture", "digest", rows)
            db.set_trace_callback(None)
            for scope in ("googleplay", "itch"):
                expected = db.execute("""SELECT rowid,game_id,value FROM name_search
                    WHERE game_id IN (SELECT game_id FROM links WHERE store=?)
                    ORDER BY rowid""", (scope,)).fetchall()
                actual = db.execute(f"SELECT rowid,game_id,value FROM name_search_{scope} ORDER BY rowid").fetchall()
                self.assertEqual(actual, expected)
                if scope == "googleplay":
                    self.assertEqual(len(actual), 18)
                else:
                    self.assertEqual(actual, [])
                inserts = [stmt for stmt in statements
                           if stmt.startswith(f"INSERT INTO name_search_{scope}(rowid,game_id,value)")]
                self.assertEqual(len(inserts), 1)
                plan = " ".join(row[3] for row in db.execute("EXPLAIN QUERY PLAN " + inserts[0]))
                self.assertIn("SEARCH links", plan)
                self.assertIn("SEARCH names", plan)
                self.assertIn("SEARCH name_range", plan)
                self.assertNotIn("SCAN name_search", plan)

    def test_exact_reviewed_catalog(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = Path(tmp)/"index.sqlite"
            INDEX.build(ROOT/"examples/catalog.multistore-142.real.json",dest)
            with sqlite3.connect(dest) as db:
                self.assertEqual(db.execute("SELECT COUNT(*) FROM games").fetchone()[0],142)
                self.assertEqual(db.execute("SELECT COUNT(*) FROM links").fetchone()[0],187)
                self.assertEqual(db.execute("SELECT COUNT(DISTINCT game_id) FROM links").fetchone()[0],141)
                for query, gid in [("Expelled!","wikidata:q133264078"),("https://inkle.itch.io/overboard","wikidata:q107089412"),("https://play.google.com/store/apps/details?id=com.InkleLtd.Overboard","wikidata:q107089412")]:
                    self.assertEqual([x["id"] for x in INDEX.search(db,query)["items"]],[gid])
                seen, cursor = [], None
                while True:
                    page = INDEX.search(db,"",limit=24,cursor=cursor)
                    seen.extend(x["id"] for x in page["items"])
                    cursor = page["next"]
                    if cursor is None:
                        break
                self.assertEqual(page["sourceSha256"],hashlib.sha256((ROOT/"examples/catalog.multistore-142.real.json").read_bytes()).hexdigest())
                self.assertEqual(len(seen),142)
                self.assertEqual(len(set(seen)),142)


if __name__ == "__main__":
    unittest.main()
