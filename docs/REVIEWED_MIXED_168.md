# Reviewed mixed storefront expansion: 168-profile candidate

Refs #268. Reviewed December 13, 2026 UTC. Base: `catalog.multistore-166.real.json` (blob `9fd116786879fec5866fabe017115a9e6fe4d3da`, master `d4150200e97c83281b6d4d966a4c40b9c40349bd`).

- [Project Highrise, Q26791591, revision 2578626374](https://www.wikidata.org/w/index.php?oldid=2578626374&title=Q26791591#P1733): direct Steam application ID 423580 in the Identifiers section. [Official listing](https://store.steampowered.com/app/423580) confirms the 2016 SomaSim standalone base game and separate purchase, not the bundle or expansions. This batch records only the verified Steam destination.
- [Sands of Salzaar, Q110439513, revision 2533674451](https://www.wikidata.org/w/index.php?oldid=2533674451&title=Q110439513#P1733): direct Steam application ID 1094520 in the Identifiers section. [Official listing](https://store.steampowered.com/app/1094520) confirms the released Han-Squirrel Studio base game and standalone purchase, distinct from DLC, soundtrack and bundles. Full PC release in 2021, not the earlier Early Access date; no platform or gameplay inheritance.

Each exact historical item was inspected for its top-level identifier, not a nested reference. [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only. No copied media, descriptions, reviews, region-specific install promise or inferred gameplay.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-166.real.json examples/reviewed-mixed-batch-168-2026-12-13.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-166.real.json examples/reviewed-mixed-batch-168-2026-12-13.json /tmp/playmancer-168.json
cmp /tmp/playmancer-168.json examples/catalog.multistore-168.real.json
node --test test/reviewed-mixed-168.test.js
```

Expected 168 profiles / 167 supported-store-linked; 160 Steam, 30 Google Play, 26 itch (216 destinations). All prior 166 games and 123 sources unchanged. No added gameplay facts or ranking change. Default remains 166; independent acceptance, exact binding and promotion remain required.

Exact-source V8 validation/importer/screener and the new test body: 45 assertions passed using a restricted HTTPS fixture adapter and JSON cloning for plain receipts. Native Node CLI, integrated build and browser NOT_RUN in this transaction. Require hosted Verify and later separate acceptance.
