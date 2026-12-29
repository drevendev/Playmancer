# Reviewed mixed storefront expansion: 220-profile candidate

Refs #268. Reviewed December 29, 2026 UTC. Base: catalog.multistore-218.real.json (blob bb3727211b09f820c1f69cb9178b411b7104198e, master 84ed45b1c105cbe99410e582a2bac367ebe4f10e).

- [Cataclysm: Dark Days Ahead](https://github.com/CleverRaven/Cataclysm-DDA): developer-project identity, corroborated by the [publisher's Steam announcement](https://discourse.cataclysmdda.org/t/now-out-on-steam/28611), which links the exact [Steam app 2330750](https://store.steampowered.com/app/2330750). Store shows a released standalone purchase (March 31, 2023) by CleverRaven / KorGgenT, not a separately counted edition of the project. No claim that all project builds or other forks are the same.
- [Open Hexagon](https://github.com/vittorioromeo/SSVOpenHexagon): developer-project identity. [Developer website](https://vittorioromeo.com/openhexagon.html), [Steam app 1358090](https://store.steampowered.com/app/1358090) and [developer itch release](https://vittorioromeo.itch.io/open-hexagon) agree on Vittorio Romeo's standalone game; both stores record November 2, 2021 release. The itch download also offers a Steam key. Distinct from Super Hexagon; count once across both stores.

Use the existing developer-project identity path; no unverified Wikidata identifiers or redirects. Factual titles, identifiers and links only, not store descriptions, media, copied source code, or inferred gameplay facts. No regional or device availability claim. Prior game records and receipts remain immutable. SuperTux was not admitted: the official Steam listing still identifies Early Access.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-218.real.json examples/reviewed-mixed-batch-220-2026-12-29.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-218.real.json examples/reviewed-mixed-batch-220-2026-12-29.json /tmp/playmancer-220.json
cmp /tmp/playmancer-220.json examples/catalog.multistore-220.real.json
node --test test/reviewed-mixed-220.test.js
```

Expected 220 profiles / 219 supported-store-linked; 212 Steam, 38 Google Play, 35 itch (285 destinations). Prior 218 games and 175 sources unchanged. Gameplay evidence stays unknown. Default remains 218.

Exact-source isolated JavaScript replay with a restricted canonical-HTTPS adapter: 47 assertions passed, including byte-identical prior 216-to-218 projection, strict screening and negative cases. Native Node CLI, integrated build and browser NOT_RUN in this wake; require exact hosted checks and later independent acceptance before binding or promotion.
