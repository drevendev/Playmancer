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

## Store-scoped browse follow-up (2026-12-09)

Newly built indexes use SQLite user_version 1 and a covering ordering index
on (store, normalized title, canonical game ID). Empty storefront-scoped
browse seeks directly into that order, including late pages; it no longer
materializes the entire storefront membership and sorts it for each page.
Version-0 offline databases remain readable with their original query path.
Rebuild to a **new file** to obtain the faster path; no migration or cursor
rewriting is required. Text and URL queries retain the original behavior.
The broad substring bottleneck above remains unresolved.

Matched local in-memory benchmark, SQLite 3.46.1: 100,000 fictional profiles,
no aliases, alternating Steam/itch links plus one additional Google Play
link every 10,000 rows. Same inputs and cursor on baseline
`d4410d5dcfa70af9badfa7ae1f157ec43bbdf994` and candidate, page size 24,
nine warm queries per case, median elapsed milliseconds including projection.
The full returned objects (including next cursors and links) were equal.

| Empty query scope | After title | Rows | Old ms | New ms |
| --- | --- | ---: | ---: | ---: |
| Steam | start | 24 | 31.601 | 0.083 |
| Steam | Fixture 090000 | 24 | 29.714 | 0.089 |
| Google Play | Fixture 040000 | 5 | 0.030 | 0.026 |

Build elapsed 1.341 to 1.520 s; SQLite page count times page size
50,507,776 to 56,082,432 bytes (+11.0%). This is a local synthetic
measurement, not public catalog growth, service latency or a million-row
guarantee. The added test exercises dense, sparse, empty and unscoped
pages, title ties, old cursors and actual query plans without a fragile
wall-clock assertion. The test passed locally against the exact modified
script; full repository tests and exact 142-catalog acceptance are left to CI.

Reproduce the fixture by generating IDs `g000000` through `g099999`,
titles `Fixture 000000` through `Fixture 099999`, using Steam app IDs
100000+i on odd i and itch URLs `https://fixture.itch.io/game-{i}` on
even i, and Play URLs with package `fixture.g{i}` on multiples of
10,000. Use separate in-memory databases populated by each revision with
snapshot "synthetic-scale" and digest "fixture"; construct the same
revision-bound cursor with after [normalized title, game ID] from the
table above. Compare complete search outputs and take nine warm timings
using time.perf_counter(), with page size 24. No fixture rows are admitted
to the public catalog.

## Scoped text lookup follow-up (2026-12-09)

For a nonempty name or alias query, the FTS/exact-name candidate set now
probes storefront membership through the existing (game_id, store) primary
key. It no longer materializes the entire storefront separately. No schema,
cursor, URL lookup, empty browse, ranking, or catalog changes. Version-0 and
version-1 indexes use the same text path.

Matched synthetic benchmark, SQLite 3.46.1: same in-memory 100,000-profile
store-scoped fixture above, plus one distinct alias `Alias 000000` through
`Alias 099999` per profile. Compared actual `search` outputs using the same
database, snapshot/digest, page size 24 and nine warm timings on baseline
`8b761c1ef4d50437bc1d1029becd05d29439fae9` and candidate. All six result
objects including cursors and links were identical.

| Query | Store | After | Returned | Old ms | New ms |
| --- | --- | --- | ---: | ---: | ---: |
| alias 099999 | Steam | start | 1 | 8.372 | 0.534 |
| 99999 | Steam | start | 1 | 7.667 | 0.089 |
| fixture | Steam | start | 24 | 172.169 | 164.488 |
| fixture | Steam | Fixture 090000 | 24 | 177.953 | 142.967 |
| alias 040000 | Google Play | start | 1 | 0.409 | 0.415 |
| not found | Steam | start | 0 | 0.016 | 0.016 |

Broad substring retrieval still materializes and sorts FTS matches; these
numbers are not a service-level latency guarantee. The focused native Python
regression passed against the modified script with indexed membership plans,
short exact aliases, Cyrillic, title ties, multi-store projection and replay
under both schema versions. Full repository Node/build/browser and exact
142-catalog acceptance were not run locally; require hosted Verify before
independent merge acceptance. No public inventory change.

## Title-ordered trigram pages (2026-12-09)

New databases use schema version 2. Assign FTS row IDs in normalized
title, canonical ID, alias order; all matching aliases of a game are
contiguous. A separate range index maps the existing keyset boundary
to the final row ID at or before that boundary. The original trigram
MATCH tokenizer and expression remain unchanged. Stream results in FTS
row order, probe storefront membership when scoped, deduplicate adjacent
game IDs, and stop at page size plus one distinct match. No intermediate
full matching-ID set or sort is required for this path. Version-0 and
version-1 databases remain readable using their original text search;
rebuild to a new file to use the new path. Old cursors remain valid
against identical snapshot/digest/query/store bindings.

Matched in-memory synthetic 100,000-game benchmark, SQLite 3.46.1:
baseline `0e68385c8cbe1429b638095f928c37bb006b7c5d` vs candidate.
Use the store fixture above, insert games in reverse order, and add
one distinct alias `Fixture alias 000000` through `Fixture alias 099999`
per game (both title and alias match the broad query). Seven warm
timings per case, same page size 24, including result/link projection.
All nine complete result objects, including next cursors and links,
were equal.

| Query | Scope | After | Old median ms | New median ms |
| --- | --- | --- | ---: | ---: |
| fixture | all | start | 311.223 | 0.316 |
| fixture | Steam | start | 340.904 | 0.387 |
| fixture | Steam | Fixture 090000 | 310.868 | 0.404 |
| fixture | Google Play | start | 335.719 | 329.865 |
| alias 099999 | Steam | start | 0.350 | 0.487 |
| 99999 | Steam | start | 0.093 | 0.092 |
| not found | Steam | start | 0.018 | 0.019 |
| literal quote/operator string | all | start | 0.017 | 0.019 |
| fixture | all | Fixture 099980 | 304.740 | 0.405 |

Build 2.524 to 2.761 seconds, SQLite page bytes 107,253,760 to
110,792,704 (+3.3%). Dense matching pages benefit substantially;
sparse storefront membership can still require scanning essentially
the entire match list, and rare alias lookup became slightly slower.
This is not a bound on worst-case query work, a cold-cache/HTTP
measurement, or a million-game deployment. The local native focused
regression passed against the exact modified script, including reverse
input order, aliases, title ties, sparse scopes, Unicode, literal query
syntax, old cursor equivalence, arbitrary intermediate cursor boundary,
and query plans without a temporary sort. Full repository acceptance
and exact 142-catalog test require hosted Verify. No catalog, ranking,
ingestion, or public Pages payload changes.

## Sparse storefront trigram projections (2026-12-09)

New offline indexes use schema version 3. For each supported store, copy
the exact normalized title/alias FTS rows only when the number of names
is at most both 4,096 and one eighth of all names. Count at most budget+1
rows per store during selection. The projected FTS table retains the global
row IDs and same tokenizer: cursor boundaries, literal matching, adjacent
alias deduplication and full result/store links are unchanged. Empty scopes
also have an empty projection. Dense or over-budget scopes retain the
version-2 global MATCH plus indexed membership path. Older v0/v1/v2
indexes remain readable; rebuild to a new file to use this optimization.
The threshold is a conservative prototype choice, not a tuned optimum.

Matched in-memory SQLite 3.46.1 synthetic benchmark, baseline
`e318d8ed1372c572b54b448b73c108e867b25c3e`, same reverse-order 100k
fixture as above, seven warm timings, page size 24. All nine complete
outputs including cursors and links were identical.

| Query | Store | After | Old median ms | New median ms |
| --- | --- | --- | ---: | ---: |
| fixture | Google Play | start | 322.677 | 0.134 |
| fixture | Google Play | Fixture 040000 | 190.495 | 0.076 |
| fixture | Steam | start | 0.354 | 0.375 |
| fixture | Steam | Fixture 090000 | 0.405 | 0.401 |
| alias 099999 | Steam | start | 0.625 | 0.608 |
| steam | Steam | start | 0.018 | 0.021 |
| missing | Google Play | start | 0.017 | 0.014 |
| fixture | all | start | 0.250 | 0.282 |
| alias 040000 | Google Play | start | 0.432 | 0.037 |

Build elapsed 2.315 to 2.504 s; page bytes 110,792,704 to 110,813,184
(+20,480). This fixture has only ten Google Play games; it does not
establish a latency bound for a dense scope with rare intersections.
The additional build work can scan global FTS rows for eligible scopes.
An alternative store-token column probe was rejected: a query for
"steam" incurred a large false-posting cost even when no title matched.
The separate scoped tables avoid indexing store names as game names.
Local native focused test against actual v2 and v3 scripts passed; the
expanded repository regression, exact real catalog, Node/build and
browser checks require hosted Verify. No catalog, ingestion, ranking,
service deployment or Pages payload change.


## Sparse projection build seek (2026-12-09)

Keep schema version 3 and identical FTS rows. Build sparse scopes by seeking
store membership and the normalized names of its games. Since global name
row IDs are contiguous and sorted by normalized name within each game,
recover each ID as the stored last row ID minus its name count plus its
one-based name position. The window sorts operate only on the already
capped sparse set; no global FTS content scan is needed for this step.

Isolated native SQL benchmark (SQLite 3.46.1), baseline
`e18ec6b18a17e8dacf18671272147deaf50157df`: 100,000 fictional games
inserted in reverse order, adjacent title ties, three distinct normalized
names per game, alternating Steam/itch and ten Google Play links. Seven
warm SELECT timings, excluding FTS insertion and the common base build:

| Scope | Rows | Old median ms | New median ms |
| --- | ---: | ---: | ---: |
| Google Play | 30 | 130.017 | 0.110 |
| No matching membership | 0 | 125.633 | 0.008 |

Complete projected row IDs, game IDs and values matched; actual insertion
into separate FTS tables and MATCH results for broad, alias, Cyrillic
and missing queries also matched. The candidate plan uses indexed
links, names and name_range lookups, with local window sorts. No claim
about total build time, cold-cache or service latency. The global FTS
construction and range computation still scale with all names; the
dense-store query limitation is unchanged. The repository regression
adds variable alias counts, duplicate aliases, ties and plan assertions.
Full repository and exact 142-catalog acceptance are pending hosted CI.
No catalog admission, ranking, ingestion or public payload change.
