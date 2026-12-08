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
            game("b","Hades II",links=[("steam","https://store.steampowered.com/app/1145350"),("googleplay","https://play.google.com/store/apps/details?id=fixture.hades2")]),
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
