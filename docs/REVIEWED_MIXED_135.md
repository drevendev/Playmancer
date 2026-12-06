# Reviewed mixed storefront expansion: 135-profile candidate

Refs #268. Reviewed December 7, 2026. Base: `catalog.multistore-134.real.json` (blob `b46a09d1ab49a4ec313b5748e4484807ac0db0e2`, master `df76db78d3ef6cfaa4e4a9bfc7ebde5fd06cf22f`).

- [Heaven's Vault, Q64845244, revision 2544012168](https://www.wikidata.org/w/index.php?title=Q64845244&oldid=2544012168): the pinned item has a direct Steam application ID 774201 (Windows qualifier). [Steam](https://store.steampowered.com/app/774201) identifies the released 2019 inkle base game and its standalone purchase, distinct from the soundtrack and deluxe bundle.
- Overboard! (inkle, 2021) remains deferred: the [developer press kit](https://www.inklestudios.com/press/overboard/), [Steam](https://store.steampowered.com/app/1546920), [Google Play](https://play.google.com/store/apps/details?id=com.InkleLtd.Overboard) and [developer itch.io](https://inkle.itch.io/overboard) support storefront discovery, but pinned direct canonical Wikidata identity Q107089412 revision 2577134057 could not be independently retrieved in this review. Do not admit or merge by title alone, including the unrelated 1997 game.

Only factual identifiers and links, under [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured data; no copied descriptions, artwork, reviews or inferred gameplay. No regional install claim.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-134.real.json examples/reviewed-mixed-batch-135-2026-12-07.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-134.real.json examples/reviewed-mixed-batch-135-2026-12-07.json /tmp/playmancer-135.json
cmp /tmp/playmancer-135.json examples/catalog.multistore-135.real.json
node --test test/reviewed-mixed-135.test.js
```

Expected 135 distinct profiles, 134 supported-store-linked; 127 Steam, 27 Google Play and 20 itch.io links (174 destinations with overlap). All 134 prior games and 91 sources unchanged, one new source, no new gameplay facts or ranking change. Default remains 134 at staging; exact observation/release binding and per-game receipt routing, title/URL browser checks and historical replay, and separate promotion remain required.

Isolated exact source-function projection and screener passed in V8 with a restricted HTTPS URL adapter, including repeatability, duplicate rejection and prior-record preservation. Native Node/build/browser acceptance is not claimed by this diagnostic.
