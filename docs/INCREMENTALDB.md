# Finding games with IncrementalDB

[IncrementalDB](https://www.incrementaldb.com/) helps locate smaller releases across stores.
Its game page identifies a lead. The linked storefront establishes the release and title.
The player never contacts IncrementalDB.

## Find candidates

Use Python 3.11+ with the standard library. Run from the repository root.

```sh
# List unique game pages in stable order without visiting them.
python3 scripts/incrementaldb_discovery.py --online > /tmp/incdb-index.json
# Inspect up to ten entries starting at a zero-based position.
python3 scripts/incrementaldb_discovery.py --online --offset 10 --limit 5
# Recheck known games even if new pages have shifted the list.
python3 scripts/incrementaldb_discovery.py --online --slugs idle-fantasy-shop,melvor-idle
```

For offline work replace `--online` with `--sitemap FILE.xml`. For a detail run also
provide `--pages DIR` containing one saved `<slug>.html` per selected game. Keep raw
pages and discovery output outside the public repository.

On 2026-12-30 the [public sitemap](https://www.incrementaldb.com/server-sitemap.xml)
contained 3,431 game paths. Removing one empty slug and 17 repetitions left 3,413
distinct URLs, including seven with a leading hyphen. Counts can change. They include
demos and titles without a supported store. The index ignores `lastmod` because
unrelated games shared a generation date. Offsets apply only to one sorted snapshot.

Online mode checks [robots.txt](https://www.incrementaldb.com/robots.txt), waits at
least two seconds between requests, follows no redirects and only requests this origin.
It reads at most ten game pages per invocation. It parses anchors inside
`.gd-section-links` without executing JavaScript or following store links. A missing
link section fails the run. An intact section with no supported links yields an empty
store list. No background job or player request is added.

## Verify before import

1. Inspect each candidate's source and official store pages. Confirm the developer,
   exact title and a released base game. Exclude playtests, demos, bundles, DLC and
   ambiguous ports. Keep browser-only entries with no supported store out of this batch.
2. Check existing titles, aliases and destinations. [Idle Fantasy Shop](https://www.incrementaldb.com/game/idle-fantasy-shop)
   already maps to `dreven:idle-fantasy-shop` through [itch.io](https://drevengames.itch.io/idle-fantasy-shop).
   [Melvor Idle](https://www.incrementaldb.com/game/melvor-idle) already maps to one
   game through [Steam](https://store.steampowered.com/app/1267910) and
   [Google Play](https://play.google.com/store/apps/details?id=com.malcs.melvoridle).
   Never change a pre-existing game ID because the discovery slug changes.
3. Start a fresh [reviewed batch](../examples/reviewed-incrementaldb-2026-12-30.json)
   with a new snapshot ID and review date. Copy only the checked identities and
   destinations. Supply the official title and exactly one recorded store URL as
   `releaseEvidence`. Set `reviewedBaseGame` only after review. The discovery
   envelope, null fields and false review flag deliberately fail import.
4. [Screen](REVIEWED_BATCH_SCREEN.md) against the intended predecessor. Resolve
   conflicts before importing. New IDs use `incrementaldb:game.<slug>` to preserve
   leading punctuation. The original source URL is kept in attribution. It is
   neither a store link nor evidence for an alias.

Record factual identities, titles and links only. Discovery tags, playtime, reviews,
descriptions, ratings and images stay out of the public batch. In particular, a label
such as “No prestige” cannot establish a positive prestige mechanic. Gameplay evidence
needs its own [review](TAG_TAXONOMY.md). Missing features stay unknown.

## First ten releases checked on 2026-12-30

The five Steam dates refer to the standalone game on Steam. Each itch.io author
listed a released standalone game. Google Play links identify the corresponding
mobile releases without implying feature parity, shared saves or device support.

| IncrementalDB page | Primary release evidence | Additional store |
| --- | --- | --- |
| [Antimatter Dimensions](https://www.incrementaldb.com/game/antimatter-dimensions) | [Steam](https://store.steampowered.com/app/1399720) · Hevipelle and collaborators · 2022-12-17 | [Google Play](https://play.google.com/store/apps/details?id=kajfosz.antimatterdimensions) · [Android developer](https://kajfik.github.io/privacy_policy.html) |
| [Auri's Promotion](https://www.incrementaldb.com/game/auris-promotion) | [itch.io](https://koreanois.itch.io/auris-promotion) · koreanois | — |
| [Cookie Clicker](https://www.incrementaldb.com/game/cookie-clicker) | [Steam](https://store.steampowered.com/app/1454400) · Orteil and DashNet · 2021-09-01 | [Google Play](https://play.google.com/store/apps/details?id=org.dashnet.cookieclicker) · DashNet, standard app |
| [Leaf Blower Revolution - Idle Game](https://www.incrementaldb.com/game/leaf-blower-revolution) | [Steam](https://store.steampowered.com/app/1468260) · Humble North · 2020-12-04 | [Google Play](https://play.google.com/store/apps/details?id=com.ezplugins.leafblowerrevolution) · Humble North |
| [NGU IDLE](https://www.incrementaldb.com/game/ngu-idle) | [Steam](https://store.steampowered.com/app/1147690) · 4G · 2019-10-01 | — |
| [Pixelgrab](https://www.incrementaldb.com/game/pixelgrab) | [itch.io](https://mirakos.itch.io/pixelgrab) · Mirakos | — |
| [Purrgatory](https://www.incrementaldb.com/game/purrgatory) | [itch.io](https://ducktourage.itch.io/purrgatory) · Ducktourage | — |
| [StockedUp Farm](https://www.incrementaldb.com/game/stockedup-farm) | [itch.io](https://boxdudestudio.itch.io/stockedup-farm) · Box Dude Studio | — |
| [Tiny Idle Reborn](https://www.incrementaldb.com/game/tiny-idle-reborn) | [itch.io](https://runthemc.itch.io/tiny-idle-reborn) · RunTheMC | — |
| [Trimps](https://www.incrementaldb.com/game/trimps) | [Steam](https://store.steampowered.com/app/1877960) · Greensatellite · 2022-05-02 | — |

## Reproduce the local preview

```sh
base=examples/catalog.multistore-223.real.json
batch=examples/reviewed-incrementaldb-2026-12-30.json
out=$(mktemp -d)
node scripts/reviewed-intake-dry-run.mjs "$base" "$batch"
node scripts/import-reviewed-mixed.mjs "$base" "$batch" "$out/catalog.json"
node scripts/validate-catalog.mjs "$out/catalog.json" --publishable
node scripts/build-demo.mjs "$out/player" --catalog "$out/catalog.json"
python3 -m unittest discover -s test -p 'test_catalog_discovery_incrementaldb.py'
node --test test/incrementaldb-intake.test.js
```

Expected preview with this base is 233 games, 232 with supported stores, and 301
unique destinations. The named batch keeps the numbered release sequence intact.
For promotion, screen again against the latest reviewed catalog, assign a fresh
numbered snapshot ID, then use the usual binding and release checks. Never replace
a later catalog with this historical preview.
