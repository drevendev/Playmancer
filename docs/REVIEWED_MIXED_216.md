# Reviewed mixed storefront expansion: 216-profile candidate

Refs #268. Reviewed December 28, 2026 UTC. Base: catalog.multistore-214.real.json (blob b45c33144c2582e6b02c8d7c2b61bba26e462bb2, master 37a168a922741ae252777a3a5edb3da6a3faff4d).

- [Age of Empires IV, Q55154676 revision 2581708653](https://www.wikidata.org/w/index.php?oldid=2581708653&title=Q55154676#P1733): direct Steam application ID 1466860, English title and aliases Age of Empires 4 and AoE 4. [Steam](https://store.steampowered.com/app/1466860) confirms the 2021 base release, now displayed as Age of Empires IV: Anniversary Edition, and a standalone base purchase. The anniversary display title is an alias, not a second game; exclude DLC, Deluxe upgrade and bundles.
- [Age of Mythology: Retold, Q114858023 revision 2580811664](https://www.wikidata.org/w/index.php?oldid=2580811664&title=Q114858023#P1733): direct Steam application ID 1934680, English title and aliases Age of Mythology Retold and AoMR. [Steam](https://store.steampowered.com/app/1934680) confirms the 2024 remaster and standard base-game purchase. Do not count the original, beta, premium upgrade, expansions or soundtrack as this game's additional records.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identities; factual titles, identifiers and links only. No store media, descriptions, gameplay observations or universal availability claims. Both canonical IDs, titles, aliases and store IDs are new to the base.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-214.real.json examples/reviewed-mixed-batch-216-2026-12-28.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-214.real.json examples/reviewed-mixed-batch-216-2026-12-28.json /tmp/playmancer-216.json
cmp /tmp/playmancer-216.json examples/catalog.multistore-216.real.json
node --test test/reviewed-mixed-216.test.js
```

Expected 216 profiles / 215 supported-store-linked; 208 Steam, 38 Google Play, 34 itch (280 destinations). Prior 214 games and 171 sources unchanged. Gameplay evidence stays unknown. Default remains 214.

Exact-source isolated JavaScript replay with a narrow canonical-HTTPS adapter passed 52 structural assertions, including byte-identical prior 213-to-214 projection and strict screening. Native Node CLI, integrated build and browser NOT_RUN in this wake (local Git DNS failure). Require hosted CI and later independent acceptance before binding or promotion.
