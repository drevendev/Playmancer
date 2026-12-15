#!/usr/bin/env python3
"""Offline discovery index prototype; never a publisher or recommendation ranker."""
import argparse
import hashlib
import json
import os
import sqlite3
import stat
import unicodedata
from contextlib import closing
from pathlib import Path

STORES = {"steam", "googleplay", "itch"}
MAX_PAGE = 50
MAX_SPARSE_NAMES = 4096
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
        CREATE TABLE name_range(sort TEXT NOT NULL, game_id TEXT NOT NULL,
                                last_rowid INTEGER NOT NULL, PRIMARY KEY(sort,game_id)) WITHOUT ROWID;
        PRAGMA user_version=3;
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
            for link in game.get("storeLinks", []):
                store, url = link["store"], link["url"]
                if store not in STORES or not url.startswith("https://"):
                    raise ValueError("Unsupported storefront link")
                db.execute("INSERT INTO links VALUES (?,?,?,?,?)", (gid,store,url,url_key(url),normalized(title)))

        # Assign contiguous FTS rowids in canonical game order, independent of
        # input order. All aliases of a game occupy the same interval.
        db.execute("""INSERT INTO name_search(rowid,game_id,value)
                      SELECT row_number() OVER (ORDER BY games.sort,games.id,names.value),
                             names.game_id,names.value FROM games JOIN names ON names.game_id=games.id""")
        db.execute("""INSERT INTO name_range
                      SELECT games.sort,games.id,max(name_search.rowid)
                      FROM name_search JOIN games ON games.id=name_search.game_id
                      GROUP BY games.sort,games.id""")

        build_sparse_scopes(db)


def build_sparse_scopes(db):
    # Copy only small, sparse storefront name sets. The global row IDs and
    # tokenizer remain identical; scope membership is fixed by the snapshot.
    budget = min(MAX_SPARSE_NAMES, db.execute("SELECT count(*) FROM names").fetchone()[0] // 8)
    for store in sorted(STORES):
        count = db.execute("""SELECT count(*) FROM (
                              SELECT 1 FROM links JOIN names ON names.game_id=links.game_id
                              WHERE links.store=? LIMIT ?)""", (store, budget+1)).fetchone()[0]
        if count > budget:
            continue
        table = "name_search_" + store
        db.execute(f"CREATE VIRTUAL TABLE {table} USING fts5(game_id UNINDEXED,value,tokenize='trigram')")
        # Global row IDs are contiguous in normalized-name order within each
        # game. Recover their exact values from the stored interval endpoint.
        db.execute(f"""INSERT INTO {table}(rowid,game_id,value)
                       SELECT name_range.last_rowid - count(*) OVER (PARTITION BY names.game_id)
                              + row_number() OVER (PARTITION BY names.game_id ORDER BY names.value) AS rowid,
                              names.game_id,names.value
                       FROM links CROSS JOIN names ON names.game_id=links.game_id
                       CROSS JOIN name_range ON name_range.sort=links.sort AND name_range.game_id=links.game_id
                       WHERE links.store=? ORDER BY rowid""", (store,))


def ordered_text_rows(db, q, store, after, count, version=2):
    boundary = db.execute("""SELECT last_rowid FROM name_range
                            WHERE (sort,game_id) <= (?,?)
                            ORDER BY sort DESC,game_id DESC LIMIT 1""", after).fetchone()
    table = "name_search"
    if version == 3 and store in STORES:
        scoped = "name_search_" + store
        if db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?", (scoped,)).fetchone():
            table = scoped
    sql = f"""SELECT games.id,games.title,games.sort FROM {table}
             CROSS JOIN games ON games.id={table}.game_id
             WHERE {table} MATCH ? AND {table}.rowid > ?"""
    args = ['"' + q.replace('"','""') + '"', boundary[0] if boundary else 0]
    if store != "all" and table == "name_search":
        sql += " AND EXISTS (SELECT 1 FROM links WHERE links.game_id=games.id AND links.store=?)"
        args.append(store)
    sql += f" ORDER BY {table}.rowid"
    rows = []
    with closing(db.execute(sql, args)) as matches:
        for row in matches:
            if not rows or row[0] != rows[-1][0]:
                rows.append(row)
                if len(rows) == count:
                    break
    return rows


def build(source, destination):
    # The existing publishable Node validator must be run before this offline tool.
    # A new output path only: on failure remove the partial index, never overwrite.
    # Open non-blocking so a FIFO cannot stall before the regular-file check.
    # Inspect the opened descriptor (not a separate path stat) and still bound
    # the read in case the regular file grows after fstat.
    with open(source, "rb", buffering=0, opener=lambda path, flags: os.open(
            path, flags | getattr(os, "O_NONBLOCK", 0))) as stream:
        info = os.fstat(stream.fileno())
        if not stat.S_ISREG(info.st_mode):
            raise ValueError("Catalog must be a regular file")
        if info.st_size > MAX_SOURCE_BYTES:
            raise ValueError("Catalog exceeds offline input budget")
        raw = bytearray()
        while len(raw) <= MAX_SOURCE_BYTES:
            chunk = stream.read(min(64 * 1024, MAX_SOURCE_BYTES + 1 - len(raw)))
            if not chunk:
                break
            raw.extend(chunk)
    if len(raw) > MAX_SOURCE_BYTES:
        raise ValueError("Catalog exceeds offline input budget")
    # Require strict UTF-8 JSON; unlike Node's permissive UTF-8 decoding,
    # malformed bytes inside JSON strings must not become replacement characters.
    snapshot = json.loads(raw.decode("utf-8"))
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
    version = db.execute("PRAGMA user_version").fetchone()[0]
    if not q and store != "all" and version in (1, 2, 3):
        sql = """SELECT games.id,games.title,links.sort FROM links
                 JOIN games ON games.id=links.game_id
                 WHERE links.store=? AND (links.sort,links.game_id) > (?,?)
                 ORDER BY links.sort,links.game_id LIMIT ?"""
        args = [store, *after]
    if not is_url and len(q) >= 3 and version in (2, 3):
        rows = ordered_text_rows(db, q, store, after, limit+1, version)
    else:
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
