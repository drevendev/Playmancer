# Reviewed mixed storefront expansion: 131-profile candidate

Refs #268. Reviewed December 6, 2026. Base: `catalog.multistore-129.real.json` (blob `effe23ea0899e85874af5f5dc63aa4bd7dbbc492`, master `fe128d2fb806ca964dcddc88095f0c842ef8001b`).

- [Reigns, Q28045408, revision 2572288210](https://www.wikidata.org/w/index.php?title=Q28045408&oldid=2572288210): pinned item direct Steam application ID 474750 and Google Play app ID com.devolver.reigns. [Steam](https://store.steampowered.com/app/474750) offers the standalone Nerial/Devolver base game released August 11, 2016; [Google Play](https://play.google.com/store/apps/details?id=com.devolver.reigns) offers the same title from DevolverDigital. Collector's extras, Reigns+ and sequels are not additional records here.
- [Goat Simulator, Q15984890, revision 2577119357](https://www.wikidata.org/w/index.php?title=Q15984890&oldid=2577119357): pinned item direct Steam application ID 265930 and Google Play app ID com.coffeestainstudios.goatsimulator. [Steam](https://store.steampowered.com/app/265930) offers the standalone Coffee Stain base game released April 1, 2014; [Google Play](https://play.google.com/store/apps/details?id=com.coffeestainstudios.goatsimulator) offers the same title from Coffee Stain Publishing. Remastered, sequels, bundles and DLC are not added.

Only factual identifiers and links, under the [Wikidata CC0 policy](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured data; no copied descriptions, media, reviews or inferred gameplay. The two official store pairs are deduplicated to two canonical games. No claim of identical platform features or universal availability.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-129.real.json examples/reviewed-mixed-batch-131-2026-12-06.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-129.real.json examples/reviewed-mixed-batch-131-2026-12-06.json /tmp/playmancer-131.json
cmp /tmp/playmancer-131.json examples/catalog.multistore-131.real.json
node --test test/reviewed-mixed-131.test.js
```

Expected 131 distinct profiles, 130 supported-store-linked; 123 Steam, 25 Google Play and 19 itch.io links (167 destinations with overlap). All 129 prior games and 86 prior source records remain unchanged. Two new sources, no gameplay observations or ranking changes. Default remains 129; separate exact observation/release binding and per-game receipt routing, browser exact title/URL search in both stores and historical replay, and default promotion are required.

The isolated source-function projection and screener passed with a restricted HTTPS URL adapter; native Node/build/browser acceptance is not claimed by that diagnostic.
