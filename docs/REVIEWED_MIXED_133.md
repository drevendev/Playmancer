# Reviewed mixed storefront expansion: 133-profile candidate

Refs #268. Reviewed December 6, 2026. Base: `catalog.multistore-131.real.json` (blob `38cd7bb7ae5c8d3f59acd59ac76791d23d411e43`, master `956586951124375a8927fd8c7d4dee0c50561c27`).

- [Reigns: Her Majesty, Q54958457, revision 2572492714](https://www.wikidata.org/w/index.php?title=Q54958457&oldid=2572492714): pinned direct Steam application ID 717640 and Google Play app ID com.devolver.reigns2. [Steam](https://store.steampowered.com/app/717640) offers the independent released game from Nerial and Synaptic Insight Technology Systems, published by Devolver Digital; [Google Play](https://play.google.com/store/apps/details?id=com.devolver.reigns2) offers the same title from DevolverDigital.
- [Reigns: Game of Thrones, Q60743421, revision 2543309081](https://www.wikidata.org/w/index.php?title=Q60743421&oldid=2543309081): pinned direct Steam application ID 897820 and Google Play app ID com.devolver.reignsGot. [Steam](https://store.steampowered.com/app/897820) offers the independent released Nerial game; [Google Play](https://play.google.com/store/apps/details?id=com.devolver.reignsGot) offers the same title from DevolverDigital. Preserve package case.

Both Steam pages show standalone purchase options separate from the complete-set bundle; both Android pages show purchase options. The original Reigns remains a separate unchanged record. No soundtrack, DLC, subscription-only variant, or bundle is counted. No platform-feature equivalence or region-wide availability is asserted. Only factual identifiers and links, under [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured data; no copied descriptions, artwork, reviews or inferred gameplay.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-131.real.json examples/reviewed-mixed-batch-133-2026-12-06.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-131.real.json examples/reviewed-mixed-batch-133-2026-12-06.json /tmp/playmancer-133.json
cmp /tmp/playmancer-133.json examples/catalog.multistore-133.real.json
node --test test/reviewed-mixed-133.test.js
```

Expected 133 distinct profiles, 132 supported-store-linked; 125 Steam, 27 Google Play and 19 itch.io links (171 destinations with overlap). All 131 prior games and 88 sources unchanged, two new sources, no new reviewed gameplay facts or ranking change. Default remains 131 at staging; exact observation/release binding and per-game receipt routing, title/URL browser checks in both stores and historical replay, and separate promotion remain required.

Isolated exact source-function projection and screener passed in V8 with a restricted HTTPS URL adapter; native Node/build/browser acceptance is not claimed by this diagnostic.
