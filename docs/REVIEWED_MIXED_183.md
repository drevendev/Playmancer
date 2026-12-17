# Reviewed mixed storefront expansion: 183-profile candidate

Refs #268. Reviewed December 17, 2026 UTC. Base: `catalog.multistore-182.real.json` (blob `3d84cfdd0e0d0c6f8c16511322c4afcd940d28e8`, master `908dee1fcae46a1f4cd0adea7661789df9c245d5`).

- [Hand of Fate 2, Q30894439, revision 2518495172](https://www.wikidata.org/w/index.php?oldid=2518495172&title=Q30894439#P1733): direct Steam application ID 456670 in Identifiers. [Official Steam base listing](https://store.steampowered.com/app/456670) identifies Defiant Development's standalone sequel released November 7, 2017, with a separate purchase option. Keep the existing Hand of Fate record unchanged; exclude soundtrack, DLC and collection bundles from the base-game count.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only. No copied descriptions, artwork, ratings or unsupported gameplay features.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-182.real.json examples/reviewed-mixed-batch-183-2026-12-17.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-182.real.json examples/reviewed-mixed-batch-183-2026-12-17.json /tmp/playmancer-183.json
cmp /tmp/playmancer-183.json examples/catalog.multistore-183.real.json
node --test test/reviewed-mixed-183.test.js
```

Expected 183 profiles / 182 supported-store-linked; 175 Steam, 34 Google Play, 27 itch (236 destinations). All prior 182 games and 139 sources unchanged. Exact-source V8 importer/screener/validator structural checks passed with a restricted HTTPS fixture adapter; native Node CLI, integrated build and browser NOT_RUN in this wake. Require hosted Verify/Basket and separate exact-head acceptance before binding/promotion. No ranking or default change.
