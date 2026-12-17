# Reviewed mixed storefront expansion: 181-profile candidate

Refs #268. Reviewed December 17, 2026 UTC. Base: `catalog.multistore-178.real.json` (blob `56190b8d68e1bbd798385e1133582193bc28e0f7`, master `9c7aa4e021118039c2c7b5f263e8c9486d68887c`).

- [Loop Hero, Q105683340, revision 2556677692](https://www.wikidata.org/w/index.php?oldid=2556677692&title=Q105683340#P1733): direct Steam application ID 1282730 in Identifiers. [Official Steam base listing](https://store.steampowered.com/app/1282730) has a separate purchase. [Mobile publisher release evidence](https://playdigious.com/games/loop-hero) and [Google Play](https://play.google.com/store/apps/details?id=com.playdigious.loophero) identify the Android port; the listing offers a free trial with full-game unlock in the same package.
- [Chants of Sennaar, Q122234668, revision 2546736139](https://www.wikidata.org/w/index.php?oldid=2546736139&title=Q122234668#P1733): direct Steam application ID 1931770 in Identifiers. [Official Steam base listing](https://store.steampowered.com/app/1931770) has a separate purchase. [Mobile publisher release evidence](https://playdigious.com/news/chants-of-sennaar-is-available-now-on-mobile) and [Google Play](https://play.google.com/store/apps/details?id=com.playdigious.chantsofsennaar) identify the Android port; the listing offers a free trial with full-game unlock in the same package.
- [Besiege, Q21152203, revision 2529273310](https://www.wikidata.org/w/index.php?oldid=2529273310&title=Q21152203#P1733): direct Steam application ID 346010 in Identifiers. [Official Steam base listing](https://store.steampowered.com/app/346010) has a separate purchase. [Mobile publisher release evidence](https://playdigious.com/games/besiege) and [Google Play](https://play.google.com/store/apps/details?id=com.playdigious.besiege) identify the Android port; the listing offers a free trial with full-game unlock in the same package.

One canonical game per title across both stores. Exclude separate demos, soundtracks, DLC and bundles. Android evidence is from the mobile publisher and storefront, not a Wikidata package claim. Do not infer platform or multiplayer parity. [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only; no copied descriptions, images, ratings or regional installation claim.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-178.real.json examples/reviewed-mixed-batch-181-2026-12-17.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-178.real.json examples/reviewed-mixed-batch-181-2026-12-17.json /tmp/playmancer-181.json
cmp /tmp/playmancer-181.json examples/catalog.multistore-181.real.json
node --test test/reviewed-mixed-181.test.js
```

Expected 181 profiles / 180 supported-store-linked; 173 Steam, 33 Google Play, 26 itch (232 destinations). All prior 178 games and 135 sources unchanged. Exact-source V8 importer/screener/validator structural checks passed with a restricted HTTPS fixture adapter; native Node CLI, integrated build and browser NOT_RUN. Require hosted Verify/Basket and separate exact-head acceptance before binding/promotion. No ranking or default change.
