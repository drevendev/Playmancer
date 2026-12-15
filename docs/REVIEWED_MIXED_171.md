# Reviewed mixed storefront expansion: 171-profile candidate

Refs #268. Reviewed December 15, 2026 UTC. Base: `catalog.multistore-168.real.json` (blob `d0607f5a213a6ddd4bf00a4223e8c4c91993272c`, master `ec71e0bdcb1d842d0a20fe45e001377f775eb235`).

- [Amazing Cultivation Simulator, Q112171143, revision 2550189461](https://www.wikidata.org/w/index.php?oldid=2550189461&title=Q112171143#P1733): direct Steam application ID 955900 in the Identifiers section. [Official listing](https://store.steampowered.com/app/955900) confirms GSQ Games, standalone 1.0 release in 2020, not Early Access or DLC.
- [Potionomics, Q113842806, revision 2548920756](https://www.wikidata.org/w/index.php?oldid=2548920756&title=Q113842806#P1733): direct Steam application ID 1874490 in the Identifiers section. [Official listing](https://store.steampowered.com/app/1874490) confirms Voracious Games, standalone 2022 release, not Deluxe or soundtrack.
- [Punch Club, Q22947371, revision 2571803001](https://www.wikidata.org/w/index.php?oldid=2571803001&title=Q22947371#P1733): direct Steam application ID 394310 in the Identifiers section. [Official listing](https://store.steampowered.com/app/394310) confirms Lazy Bear Games, standalone 2016 release, not sequel, Deluxe package or bundle.

Each exact historical item was inspected for its top-level identifier, not a nested reference. [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only. No copied media, descriptions, reviews, region-specific install promise or inferred gameplay. Steam only in this batch.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-168.real.json examples/reviewed-mixed-batch-171-2026-12-15.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-168.real.json examples/reviewed-mixed-batch-171-2026-12-15.json /tmp/playmancer-171.json
cmp /tmp/playmancer-171.json examples/catalog.multistore-171.real.json
node --test test/reviewed-mixed-171.test.js
```

Expected 171 profiles / 170 supported-store-linked; 163 Steam, 30 Google Play, 26 itch (219 destinations). All prior 168 games and 125 sources unchanged. No added gameplay facts or ranking change. Default remains 168; independent acceptance, exact binding and promotion remain required.

Exact-source V8 validation/importer/screener and the new test body: 58 assertions passed using a restricted HTTPS fixture adapter and JSON cloning for plain receipts. Historical 166→168 output reproduced byte-for-byte. Native Node CLI, integrated build and browser NOT_RUN in this transaction. Require hosted Verify and later separate acceptance.
