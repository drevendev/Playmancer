# Reviewed mixed storefront expansion: 186-profile candidate

Refs #268. Reviewed December 18, 2026 UTC. Base: `catalog.multistore-185.real.json` (blob `efbb54592ad3485cd9d501d05a2539399af1a12d`, master `b8779e6f0ec0ff83a31b6e0ae623e71e5e5c1109`).

- [Reus 2, Q118370017, revision 2570639335](https://www.wikidata.org/w/index.php?oldid=2570639335&title=Q118370017#P1733): direct Steam application ID 1875060 under Identifiers. [Official Steam base listing](https://store.steampowered.com/app/1875060) identifies the released Abbey Games title (May 28, 2024) with a standalone purchase option. Keep the existing Reus (222730) as a distinct game; exclude the demo, DLC and complete-edition bundles.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only. No copied descriptions, artwork, ratings or unsupported gameplay features.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-185.real.json examples/reviewed-mixed-batch-186-2026-12-18.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-185.real.json examples/reviewed-mixed-batch-186-2026-12-18.json /tmp/playmancer-186.json
cmp /tmp/playmancer-186.json examples/catalog.multistore-186.real.json
node --test test/reviewed-mixed-186.test.js
```

Expected 186 profiles / 185 supported-store-linked; 178 Steam, 34 Google Play, 27 itch (239 destinations). All prior 185 games and 142 sources unchanged. Exact-source V8 importer/screener/validator structural replay passed 20 assertions with a restricted HTTPS fixture adapter; native Node CLI, integrated build and browser NOT_RUN in this wake. Require hosted Verify/Basket and separate exact-head acceptance before binding/promotion. No ranking or default change.
