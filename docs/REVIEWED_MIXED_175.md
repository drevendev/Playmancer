# Reviewed mixed storefront expansion: 175-profile candidate

Refs #268. Reviewed December 16, 2026 UTC. Base: `catalog.multistore-174.real.json` (blob `f5e8659960856bec8ed8a72d9c7f53116c828f2f`, master `a67487a9a8e17826c87232b895d6579e57fb54e6`).

- [Age of Wonders: Planetfall, Q60676089, revision 2534781353](https://www.wikidata.org/w/index.php?oldid=2534781353&title=Q60676089#P1733): direct Steam application ID 718850 in Identifiers. [Q130721073](https://www.wikidata.org/wiki/Q130721073) resolves to Q60676089, retained as an identity redirect. [Official listing](https://store.steampowered.com/app/718850) confirms Triumph Studios, standalone base release August 6, 2019, and a separate base purchase distinct from Deluxe/Premium editions and DLC.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual title, identifiers and links only. No gameplay inference, copied store content, or regional installation claim.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-174.real.json examples/reviewed-mixed-batch-175-2026-12-16.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-174.real.json examples/reviewed-mixed-batch-175-2026-12-16.json /tmp/playmancer-175.json
cmp /tmp/playmancer-175.json examples/catalog.multistore-175.real.json
node --test test/reviewed-mixed-175.test.js
```

Expected 175 profiles / 174 supported-store-linked; 167 Steam, 30 Google Play, 26 itch (223 destinations). All prior 174 games and 131 sources unchanged. No added gameplay facts, ranking or default change. Exact-source V8 importer/screener/validator: 19 checks passed with a restricted HTTPS fixture adapter; not native URL implementation or full CLI tests. Native Node CLI, integrated build and browser NOT_RUN. Require hosted Verify/Basket and separate exact-head acceptance before binding and promotion.
