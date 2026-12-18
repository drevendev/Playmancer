# Reviewed mixed storefront expansion: 187-profile candidate

Refs #268. Reviewed December 18, 2026 UTC. Base: `catalog.multistore-186.real.json` (blob `7511005c172a378559bf6f5bcb5d8c1207e45a78`, master `abd381009ae74e7255eff0e10c1c9d6502449488`).

- [Stacklands, Q111536196, revision 2352807657](https://www.wikidata.org/w/index.php?oldid=2352807657&title=Q111536196#P1733): direct Steam application ID 1948280 under Identifiers. [Official Steam base listing](https://store.steampowered.com/app/1948280) confirms Sokpop Collective's released April 8, 2022 title and a standalone purchase option. [Developer itch.io listing](https://sokpop.itch.io/stacklands) marks the game released and offers Windows/macOS downloads plus a Steam key. Both destinations identify one base game; exclude DLC, bundles, and unverified mobile listings.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only. No copied descriptions, artwork, ratings or unsupported gameplay features.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-186.real.json examples/reviewed-mixed-batch-187-2026-12-18.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-186.real.json examples/reviewed-mixed-batch-187-2026-12-18.json /tmp/playmancer-187.json
cmp /tmp/playmancer-187.json examples/catalog.multistore-187.real.json
node --test test/reviewed-mixed-187.test.js
```

Expected 187 distinct profiles / 186 supported-store-linked; 179 Steam, 34 Google Play, 28 itch (241 unique destinations). All prior 186 games and 143 sources unchanged. Exact-source V8 importer/screener/validator structural replay passed 28 assertions with a restricted HTTPS fixture adapter; native Node CLI, integrated build and browser NOT_RUN in this wake. Require hosted Verify/Basket and separate exact-head acceptance before binding/promotion. No ranking or default change.
