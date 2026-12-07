# Reviewed mixed storefront expansion: 138-profile candidate

Refs #268. Reviewed December 7, 2026. Base: `catalog.multistore-137.real.json` (blob `42cd8ed122019081189daac5dee8fecebde06a3f`, master `2449854003961e2191a6eba3fdbfff6a92258f2d`).

- [Frog Detective 3: Corruption at Cowboy County, Q114798749, revision 2551173588](https://www.wikidata.org/w/index.php?title=Q114798749&oldid=2551173588): direct Steam application ID 1171320 under Identifiers and short English alias. The [standalone Steam offer](https://store.steampowered.com/app/1171320) and [released developer itch.io offer](https://fisho.itch.io/frog-detective-3) identify the same third game, released in 2022. The store calendar dates differ by a day, so only the year is recorded in this receipt. The first and second games remain distinct unchanged profiles. The trilogy bundle and soundtrack are not additional base games.
- Overboard! remains deferred: the official Steam, itch.io and Android offers were readable, but the pinned direct Wikidata identity could not be independently retrieved in this review. No row admitted.

Only factual identifiers and links, [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured data; no copied descriptions, artwork, reviews or inferred gameplay. No regional install claim.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-137.real.json examples/reviewed-mixed-batch-138-2026-12-07.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-137.real.json examples/reviewed-mixed-batch-138-2026-12-07.json /tmp/playmancer-138.json
cmp /tmp/playmancer-138.json examples/catalog.multistore-138.real.json
node --test test/reviewed-mixed-138.test.js
```

Expected 138 distinct profiles, 137 supported-store-linked; 130 Steam, 27 Google Play and 23 itch.io links (180 destinations with overlap). All 137 prior games and 94 sources unchanged. No added gameplay facts or ranking change. Default remains 137; exact observation/release binding and per-game receipts, cumulative title/URL browser checks and historical replay, and separate promotion remain required.

Exact source-function importer and screener passed in isolated V8 with a restricted HTTPS adapter: repeatability, prior records, alias, ready row and duplicate rejection. Native Node/build/browser acceptance is not claimed by this diagnostic.
