# Reviewed mixed storefront expansion: 192-profile candidate

Refs #268. Reviewed December 20, 2026 UTC. Base: `catalog.multistore-191.real.json` (blob `2499572b8489464883e83117e0aac4f377f7ea4e`, master `095d9290a7e6e79f4fb9feff247ea7fce63b328c`).

- [Lake, Q108433275, revision 2492636383](https://www.wikidata.org/w/index.php?oldid=2492636383&title=Q108433275#P1733): direct Steam application ID 1118240 in Identifiers, with Windows qualifier; not a nested reference. [Official Steam listing](https://store.steampowered.com/app/1118240) confirms Gamious's standalone game released September 1, 2021 and a separate purchase option. Exclude demo, DLC and similarly named works; Steam only in this batch.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only. No copied descriptions, artwork, ratings, cross-platform gameplay inference or unverified features.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-191.real.json examples/reviewed-mixed-batch-192-2026-12-20.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-191.real.json examples/reviewed-mixed-batch-192-2026-12-20.json /tmp/playmancer-192.json
cmp /tmp/playmancer-192.json examples/catalog.multistore-192.real.json
node --test test/reviewed-mixed-192.test.js
```

Expected 192 distinct profiles / 191 supported-store-linked; 184 Steam, 36 Google Play, 28 itch (248 unique destinations). All prior 191 games and 148 sources unchanged; gameplay remains unknown for the entrant.

Exact-source V8 importer/screener/validator structural replay passed with a restricted canonical HTTPS fixture adapter; historical 190-to-191 replay produced identical bytes. Native Node CLI, integrated build and browser NOT_RUN in this wake (GitHub DNS unavailable in local container). Require hosted Verify/Basket and separate exact-head acceptance before binding/promotion. No ranking or default change.
