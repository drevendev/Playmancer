# Reviewed mixed storefront expansion: 191-profile candidate

Refs #268. Reviewed December 20, 2026 UTC. Base: `catalog.multistore-190.real.json` (blob `a303f4515bcb3a3e5ef2c6da36bac2fbd8ffa1cf`, master `4405a50b2b091d1b1761f5f58e08b8f34db086f9`).

- [Road Not Taken, Q19866959, revision 2577129120](https://www.wikidata.org/w/index.php?oldid=2577129120&title=Q19866959#P1733): direct Steam application ID 293740, with matching Windows and macOS platform qualifiers, not merely a nested reference. [Official Steam listing](https://store.steampowered.com/app/293740) confirms Spry Fox's standalone game released August 5, 2014 and a separate purchase option. Steam only; no universal device compatibility claim.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only. No copied descriptions, artwork, ratings, cross-platform gameplay inference or unverified features.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-190.real.json examples/reviewed-mixed-batch-191-2026-12-20.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-190.real.json examples/reviewed-mixed-batch-191-2026-12-20.json /tmp/playmancer-191.json
cmp /tmp/playmancer-191.json examples/catalog.multistore-191.real.json
node --test test/reviewed-mixed-191.test.js
```

Expected 191 distinct profiles / 190 supported-store-linked; 183 Steam, 36 Google Play, 28 itch (247 unique destinations). All prior 190 games and 147 sources unchanged; gameplay remains unknown for the entrant.

Exact-source V8 importer/screener/validator structural replay passed with a restricted canonical HTTPS fixture adapter; historical 189-to-190 replay produced identical bytes. Native Node CLI, integrated build and browser NOT_RUN in this wake (GitHub DNS unavailable in local container). Require hosted Verify/Basket and separate exact-head acceptance before binding/promotion. No ranking or default change.
