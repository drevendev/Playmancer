# Reviewed mixed storefront expansion: 161-profile candidate

Refs #268. Reviewed December 12, 2026 UTC. Base: `catalog.multistore-159.real.json` (blob `7de1d044410bc4b271c0bb8e38c8b8fd0830b5d6`, master `117830b4f8b2d804382a796276395d3302cbea6b`).

- [Brütal Legend, Q580794, revision 2558571156](https://www.wikidata.org/w/index.php?oldid=2558571156&title=Q580794#P1733): direct Steam application ID 225260 and itch URL. [Steam](https://store.steampowered.com/app/225260) lists a standalone purchasable Double Fine PC release; [developer itch listing](https://doublefine.itch.io/brutal-legend) is a released paid download and links the Steam game. Keep Steam's ASCII title and the developer's accented title as a reviewed alias on one identity. The itch listing explicitly excludes online multiplayer outside Steam: do not infer shared cross-store mode support. Exclude soundtrack, DLC and bundles as separate games.
- [Pan'orama, Q120732099, revision 2518794470](https://www.wikidata.org/w/index.php?oldid=2518794470&title=Q120732099#P1733): direct Steam application ID 1730250. [Official Steam listing](https://store.steampowered.com/app/1730250) identifies the released standalone Chicken Launcher/Awaken Realms game (2023-05-09), offered separately from soundtrack and bundle. No gameplay or platform claims inferred.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual identifiers, titles and links only. No copied media, descriptions, reviews or inferred gameplay.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-159.real.json examples/reviewed-mixed-batch-161-2026-12-12.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-159.real.json examples/reviewed-mixed-batch-161-2026-12-12.json /tmp/playmancer-161.json
cmp /tmp/playmancer-161.json examples/catalog.multistore-161.real.json
node --test test/reviewed-mixed-161.test.js
```

Expected 161 profiles, 160 supported-store-linked; 153 Steam, 30 Google Play, 26 itch (209 destinations). All prior 159 games and 116 sources unchanged. No added gameplay facts or ranking change. Default remains 159; independent acceptance, exact binding and promotion remain required.

Exact-source V8 validation/importer/screener checks passed (restricted HTTPS fixture adapter; 36 assertions). Native Node CLI, integrated build and browser NOT_RUN in this transaction. Require hosted Verify and later separate acceptance.
