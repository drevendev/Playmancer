# Reviewed mixed storefront expansion: 190-profile candidate

Refs #268. Reviewed December 20, 2026 UTC. Base: `catalog.multistore-189.real.json` (blob `e5b6561cb562138731e405c94dd333d0dd2d4565`, master `afce5af3b348e5ab701312c8ea7cf413a42709ae`).

- [Balatro, Q124357469, revision 2568355430](https://www.wikidata.org/w/index.php?oldid=2568355430&title=Q124357469#P1733): direct Steam application ID 2379780, not merely a nested reference. [Official Steam listing](https://store.steampowered.com/app/2379780) confirms LocalThunk / Playstack's standalone game released February 20, 2024 and a purchase option separate from its soundtrack. [Official Google Play listing](https://play.google.com/store/apps/details?id=com.playstack.balatro.android) confirms the same title, Playstack, and a purchase option for the Android game. Count one base game across both stores. Exclude soundtrack, bundles and unsupported stores. No universal regional or device availability claim.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only. No copied descriptions, artwork, ratings, cross-platform gameplay inference or unverified features.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-189.real.json examples/reviewed-mixed-batch-190-2026-12-20.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-189.real.json examples/reviewed-mixed-batch-190-2026-12-20.json /tmp/playmancer-190.json
cmp /tmp/playmancer-190.json examples/catalog.multistore-190.real.json
node --test test/reviewed-mixed-190.test.js
```

Expected 190 distinct profiles / 189 supported-store-linked; 182 Steam, 36 Google Play, 28 itch (246 unique destinations). All prior 189 games and 146 sources unchanged; gameplay remains unknown for the entrant.

Exact-source V8 importer/screener/validator structural replay passed with a restricted canonical HTTPS fixture adapter; historical 187-to-189 replay produced identical bytes. Native Node CLI, integrated build and browser NOT_RUN in this wake (GitHub DNS unavailable in local container). Require hosted Verify/Basket and separate exact-head acceptance before binding/promotion. No ranking or default change.
