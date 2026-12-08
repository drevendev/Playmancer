# Offline indexed discovery experiment

Refs #268. December 9, 2026. This is a local SQLite FTS5 prototype, not a hosted API, ingestion source, new ranking method, or Pages payload. The current public 142-game catalog and all historical releases remain untouched.

## Contract

- Run the existing publishable catalog validator before building. The prototype does not independently grant rights or check storefront availability. It projects only canonical IDs, titles, aliases and already recorded storefront destinations. It does not import descriptions, tags, review text, private preferences or artwork.
- Immutable input digest and snapshot ID bind every page cursor to its normalized query and store scope. Results are ordered by normalized title and canonical ID, not popularity or recommendation affinity. A page returns at most 50 records (24 by default).
- Literal Unicode NFKC/casefold substring lookup uses SQLite FTS5 trigrams; one- and two-character nonempty queries match exact titles/aliases only. An empty query browses the sorted index. This differs deliberately from the existing browser picker and is not a proposed silent behavior change. URL lookup uses the recorded canonical URL (optional trailing slash when no query/fragment); an active storefront scope must match the URL's own store. No arbitrary URL fetches or fuzzy identity merges.
- Duplicate store URLs and duplicate game IDs fail closed. New output paths only; partial failures remove the new index. The JSON reader retains an 8 MiB bound. The row-stream population function is an experiment, not an incremental ingestion implementation. No database or synthetic data is added to Pages.

## Reproduce

```sh
node scripts/validate-catalog.mjs examples/catalog.multistore-142.real.json --publishable
python3 scripts/catalog-discovery-index.py build examples/catalog.multistore-142.real.json /tmp/playmancer-142-index.sqlite
python3 scripts/catalog-discovery-index.py search /tmp/playmancer-142-index.sqlite 'Expelled!'
python3 scripts/catalog-discovery-index.py search /tmp/playmancer-142-index.sqlite 'https://inkle.itch.io/overboard' --store itch
python3 -m unittest discover -s test -p 'test_catalog_discovery_index.py' -v
```

Local focused tests: 5 passed. The exact 142-file test requires the repository checkout (not available locally after GitHub DNS failure); hosted Verify runs it without a skip. The exact source catalog was independently inspected via GitHub: 142 standalone profiles, 141 linked, 187 HTTPS destinations, no repeated store within a profile. No browser or integrated build was run locally.

## Synthetic benchmark (not real inventory)

SQLite 3.46.1, Python local container, 100,000 generated profiles with one distinct alias each, no storefront links or gameplay evidence. A new on-disk database took 2.394 seconds and occupied 81,965,056 bytes. Seven warm in-process queries per case, median elapsed wall time including result/link projection:

| Query | Returned | More | Median ms |
| --- | ---: | --- | ---: |
| 99999 | 1 | no | 0.113 |
| Invented | 24 | yes | 301.062 |
| empty browse | 24 | yes | 0.144 |
| alias 099999 | 1 | no | 0.619 |

Repeat on the same host if comparing changes:

```python
import importlib.util, sqlite3, tempfile, time, statistics, pathlib
s = importlib.util.spec_from_file_location('i', 'scripts/catalog-discovery-index.py')
m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
with tempfile.TemporaryDirectory() as d:
    p = pathlib.Path(d) / 'synthetic.sqlite'
    c = sqlite3.connect(p); t = time.perf_counter()
    m.populate(c, 'synthetic-bench', 'fixture', (
        {'kind':'game', 'id':f'synthetic:{i:06}',
         'name':f'Invented profile {i:06}', 'aliases':[f'Invented alias {i:06}']}
        for i in range(100000)))
    print('build seconds', time.perf_counter()-t, 'bytes', p.stat().st_size)
    for q in ['99999', 'Invented', '', 'alias 099999']:
        times = []
        for _ in range(7):
            t = time.perf_counter(); result = m.search(c, q)
            times.append((time.perf_counter()-t)*1000)
        print(q, len(result['items']), bool(result['next']), statistics.median(times))
    c.close()
```

## Decision and next gate

Exact URL and rare-name queries can use an indexed path; broad substring queries still materialize the matching ID set and sort it. Bounded response size is not bounded query work. The 301 ms broad-query result at 100k and the database footprint rule out declaring this a million-game architecture or sending the database wholesale to mobile. No HTTP, cold-cache, transfer, browser or concurrent service latency was measured.

Keep the current offline player and exact versioned evidence. Next compare a prefix/order index and a bounded candidate retrieval strategy against this same fixture, preserving deterministic cursor semantics and explicitly measuring broad/late queries and short titles. Then decide how to deliver revision-addressed search pages (static shards versus an external indexed service), with last-good rollback and an independently tested historical basket path. Do not equate searchable titles with evidence-rich recommendation candidates. Scheduled source-specific ingestion still needs its own persisted cursor, idempotent upsert, provenance/rights and quarantine gates; this prototype does not solve those.
