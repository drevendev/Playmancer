# Reviewed mixed storefront expansion: 185-profile candidate

Refs #268. Reviewed December 18, 2026 UTC. Base: `catalog.multistore-183.real.json` (blob `10070b6e4fa06239982eab5083264b40a71d7ab3`, master `bf0733a182332c39bee7e92674e4331718923877`).

- [Cozy Grove, Q106315921, revision 2523320243](https://www.wikidata.org/w/index.php?oldid=2523320243&title=Q106315921#P1733): direct Steam application ID 1458100 in Identifiers. [Official Steam base listing](https://store.steampowered.com/app/1458100) identifies the released Spry Fox game with a standalone purchase option. Exclude DLC, bundles and the separate Camp Spirit sequel.
- [Democracy 4, Q97482452, revision 2520106704](https://www.wikidata.org/w/index.php?oldid=2520106704&title=Q97482452#P1733): direct Steam application ID 1410710 in Identifiers. [Official Steam base listing](https://store.steampowered.com/app/1410710) identifies Positech Games' full release (January 2022), separately purchasable from DLC and bundles. Do not merge with earlier series entries.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only. No copied descriptions, artwork, ratings or unsupported gameplay features.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-183.real.json examples/reviewed-mixed-batch-185-2026-12-18.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-183.real.json examples/reviewed-mixed-batch-185-2026-12-18.json /tmp/playmancer-185.json
cmp /tmp/playmancer-185.json examples/catalog.multistore-185.real.json
node --test test/reviewed-mixed-185.test.js
```

Expected 185 profiles / 184 supported-store-linked; 177 Steam, 34 Google Play, 27 itch (238 destinations). All prior 183 games and 140 sources unchanged. Exact-source V8 importer/screener/validator structural checks passed with a restricted HTTPS fixture adapter; native Node CLI, integrated build and browser NOT_RUN in this wake. Require hosted Verify/Basket and separate exact-head acceptance before binding/promotion. No ranking or default change.
