# Reviewed mixed storefront expansion: 189-profile candidate

Refs #268. Reviewed December 19, 2026 UTC. Base: `catalog.multistore-187.real.json` (blob `f9b808869594e97df602b50d00bca8a96c983ab3`, master `94d676af4e855e17b378675f0ce9cec64871aca9`).

- [Duck Detective: The Secret Salami, Q125506046, revision 2576104829](https://www.wikidata.org/w/index.php?oldid=2576104829&title=Q125506046#P1733): direct Steam application ID 2637990. [Official Steam listing](https://store.steampowered.com/app/2637990) confirms Happy Broccoli Games' standalone released May 23, 2024 game and purchase option. [Google Play](https://play.google.com/store/apps/details?id=com.snapbreak.duckdetective) offers the first two levels and a full-game unlock; [Snapbreak's game catalog](https://www.snapbreak.com/games/) and [publisher partnership announcement](https://www.gamespress.com/en-US/Snapbreak-partners-with-Happy-Broccoli-to-Bring-the-Acclaimed-Duck-Det) corroborate the mobile port. Count one base game; not the sequel, soundtrack or bundle.
- [Tiny Kingdom, Q130731830, revision 2370625591](https://www.wikidata.org/w/index.php?oldid=2370625591&title=Q130731830#P1733): direct Steam application ID 2438260. [Official Steam listing](https://store.steampowered.com/app/2438260) confirms neltile's standalone released January 30, 2025 game and purchase option. [Developer itch page](https://neltile.itch.io/tiny-kingdom) explicitly directs visitors to Steam for the full version, so exclude the itch demo despite its Released label. Exclude Steam demo and bundles.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only. No copied descriptions, artwork, ratings, cross-platform gameplay inference or unverified features.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-187.real.json examples/reviewed-mixed-batch-189-2026-12-19.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-187.real.json examples/reviewed-mixed-batch-189-2026-12-19.json /tmp/playmancer-189.json
cmp /tmp/playmancer-189.json examples/catalog.multistore-189.real.json
node --test test/reviewed-mixed-189.test.js
```

Expected 189 distinct profiles / 188 supported-store-linked; 181 Steam, 35 Google Play, 28 itch (244 unique destinations). All prior 187 games and 144 sources unchanged. Exact-source V8 importer/screener/validator structural replay passed 39 assertions with a restricted HTTPS fixture adapter; native Node CLI, integrated build and browser NOT_RUN in this wake. Require hosted Verify/Basket and separate exact-head acceptance before binding/promotion. No ranking or default change.
