#!/usr/bin/env python3
"""Offline discovery index prototype; never a publisher or recommendation ranker."""
import argparse
import hashlib
import json
import sqlite3
import unicodedata
from contextlib import closing
from pathlib import Path

STORES = {"steam", "googleplay", "itch"}
MAX_PAGE = 50
MAX_SOURCE_BYTES = 8 * 1024 * 1024


def normalized(value):
    return unicodedata.normalize("NFKC", value).casefold().strip()


def url_key(value):
    # Only compare recorded URLs; never fetch or invent a destination.
    return value.rstrip("/") if "?" not in value and "#" not in value else value


def populate(db, snapshot_id, digest, games):
    db.execute("PRAGMA foreign_keys=ON")
    db.executescript("""
        CREATE TABLE revision(snapshot TEXT NOT NULL, digest TEXT NOT NULL);
        CREATE TABLE games(id TEXT PRIMARY KEY, title TEXT NOT NULL, sort TEXT NOT NULL);
        CREATE INDEX game_order ON games(sort,id);
        CREATE TABLE names(game_id TEXT REFERENCES games(id), value TEXT NOT NULL,
                           PRIMARY KEY(game_id,value));
        CREATE INDEX exact_name ON names(value,game_id);
        CREATE VIRTUAL TABLE name_search USING fts5(game_id UNINDEXED,value,tokenize='trigram');
        CREATE TABLE links(game_id TEXT REFERENCES games(id), store TEXT NOT NULL,
                           url TEXT NOT NULL, key TEXT UNIQUE NOT NULL, sort TEXT NOT NULL,
                           PRIMARY KEY(game_id,store));
        CREATE INDEX store_scope ON links(store,game_id);
        CREATE INDEX store_order ON links(store,sort,game_id);
        PRAGMA user_version=1;
    """)
    with db:
        db.execute("INSERT INTO revision VALUES (?,?)", (snapshot_id, digest))
        for game in games:
            if game["kind"] != "game" or game.get("parentId") is not None:
                raise ValueError("Only standalone game records are supported")
            gid, title = game["id"], game["name"]
            if not gid or not normalized(title):
                raise ValueError("Empty game identity or title")
            db.execute("INSERT INTO games VALUES (?,?,?)", (gid, title, normalized(title)))
            names = sorted({normalized(n) for n in [title, *game.get("aliases", [])] if normalized(n)})
            db.executemany("INSERT INTO names VALUES (?,?)", [(gid,n) for n in names])
            db.executemany("INSERT INTO name_search VALUES (?,?)", [(gid,n) for n in names])
            for link in game.get("storeLinks", []):
                store, url = link["store"], link["url"]
                if store not in STORES or not url.startswith("https://"):
                    raise ValueError("Unsupported storefront link")
                db.execute("INSERT INTO links VALUES (?,?,?,?,?)", (gid,store,url,url_key(url),normalized(title)))


def build(source, destination):
    # The existing publishable Node validator must be run before this offline tool.
    # A new output path only: on failure remove the partial index, never overwrite.
    with Path(source).open("rb") as stream:
        raw = stream.read(MAX_SOURCE_BYTES + 1)
    if len(raw) > MAX_SOURCE_BYTES:
        raise ValueError("Catalog exceeds offline input budget")
    snapshot = json.loads(raw)
    if snapshot["kind"] != "real" or snapshot["schemaVersion"] != 1:
        raise ValueError("Expected a validated real catalog snapshot")
    dest = Path(destination)
    with dest.open("xb"):
        pass
    try:
        with closing(sqlite3.connect(dest)) as db:
            populate(db, snapshot["snapshotId"], hashlib.sha256(raw).hexdigest(), snapshot["games"])
    except BaseException:
        dest.unlink(missing_ok=True)
        raise


def search(db, query, store="all", limit=24, cursor=None):
    if store not in STORES | {"all"} or type(limit) is not int or not 1 <= limit <= MAX_PAGE:
        raise ValueError("Invalid store or page size")
    if not isinstance(query, str) or len(query) > 512 or "\x00" in query:
        raise ValueError("Invalid query")
    query = query.strip()
    is_url = query.startswith(("https://", "http://"))
    q = url_key(query) if is_url else normalized(query)
    snapshot, digest = db.execute("SELECT snapshot,digest FROM revision").fetchone()
    binding = [snapshot, digest, q, store]
    after = ["", ""]
    if cursor is not None:
        if (not isinstance(cursor, dict) or cursor.get("binding") != binding or
                not isinstance(cursor.get("after"), list) or len(cursor["after"]) != 2 or
                any(not isinstance(v,str) or len(v)>512 for v in cursor["after"])):
            raise ValueError("Cursor does not match this revision/query/store")
        after = cursor["after"]
    # Trigram MATCH is a literal substring after normalization; short queries
    # deliberately use exact names rather than an unindexed scan at scale.
    sql, args = "SELECT id,title,sort FROM games WHERE (sort,id) > (?,?)", list(after)
    if is_url:
        sql += " AND id IN (SELECT game_id FROM links WHERE key=?"
        args.append(q)
        if store != "all":
            sql += " AND store=?"
            args.append(store)
        sql += ")"
    elif len(q) >= 3:
        sql += " AND id IN (SELECT game_id FROM name_search WHERE name_search MATCH ?)"
        args.append('"' + q.replace('"','""') + '"')
    elif q:
        sql += " AND id IN (SELECT game_id FROM names WHERE value=?)"
        args.append(q)
    if store != "all" and not is_url:
        # Text matches already select candidate IDs. Probe each candidate's
        # indexed storefront membership instead of materializing the store.
        if q:
            sql += " AND EXISTS (SELECT 1 FROM links WHERE links.game_id=games.id AND links.store=?)"
        else:
            sql += " AND id IN (SELECT game_id FROM links WHERE store=?)"
        args.append(store)
    sql += " ORDER BY sort,id LIMIT ?"
    # Empty scoped browse is a keyset range in storefront order, not a
    # materialized set of every game in that store. Old offline indexes retain
    # their original query and cursor semantics until rebuilt.
    if not q and store != "all" and db.execute("PRAGMA user_version").fetchone()[0] == 1:
        sql = """SELECT games.id,games.title,links.sort FROM links
                 JOIN games ON games.id=links.game_id
                 WHERE links.store=? AND (links.sort,links.game_id) > (?,?)
                 ORDER BY links.sort,links.game_id LIMIT ?"""
        args = [store, *after]
    rows = db.execute(sql, [*args, limit+1]).fetchall()
    items = []
    for gid,title,_ in rows[:limit]:
        links = db.execute("SELECT store,url FROM links WHERE game_id=? ORDER BY store", (gid,))
        items.append({"id":gid,"name":title,"storeLinks":[{"store":s,"url":u} for s,u in links]})
    next_cursor = None if len(rows) <= limit else {"binding":binding,"after":[rows[limit-1][2],rows[limit-1][0]]}
    return {"snapshotId":snapshot,"sourceSha256":digest,"items":items,"next":next_cursor}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    make = sub.add_parser("build")
    make.add_argument("catalog")
    make.add_argument("database")
    find = sub.add_parser("search")
    find.add_argument("database")
    find.add_argument("query")
    find.add_argument("--store", default="all", choices=sorted(STORES | {"all"}))
    find.add_argument("--limit", type=int, default=24)
    find.add_argument("--cursor", type=json.loads)
    args = parser.parse_args()
    if args.command == "build":
        build(args.catalog,args.database)
    else:
        with closing(sqlite3.connect(Path(args.database).resolve().as_uri()+"?mode=ro",uri=True)) as db:
            print(json.dumps(search(db,args.query,args.store,args.limit,args.cursor),ensure_ascii=False))


if __name__ == "__main__":
    main()
