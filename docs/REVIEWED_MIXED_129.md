# Reviewed mixed storefront expansion: 129-profile candidate

Refs #268. Reviewed December 5, 2026. Base: `catalog.multistore-127-cyrillic.real.json` (blob `dc007ffab959fc33b2928229783564c6b71072c3`, master `d4588cb6f3f8a0b4b3f4a092c6641c19194e1778`).

- [Sovereign Syndicate (Q119711007)](https://www.wikidata.org/wiki/Q119711007#P1733): the current item displays direct P1733=1674920 and footer revision 2519013836. [Steam](https://store.steampowered.com/app/1674920) offers the standalone base game by Crimson Herring Studios, released January 15, 2024. The demo, soundtrack, artbook and bundles are not separate additions.
- [Scorn (Q48988603)](https://www.wikidata.org/wiki/Q48988603#P1733): the current item displays direct P1733=698670 and footer revision 2523395427. [Steam](https://store.steampowered.com/app/698670) offers the standalone base game by Ebb Software, released October 14, 2022. Deluxe extras are not counted separately.

The current item views supplied direct statements and their revision identifiers; separate historical-revision HTTP replay was inaccessible and is not claimed. Only factual identifiers and links, under the [Wikidata CC0 policy](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured data; no copied descriptions, media, reviews or inferred gameplay. No universal availability claim.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-127-cyrillic.real.json examples/reviewed-mixed-batch-129-2026-12-05.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-127-cyrillic.real.json examples/reviewed-mixed-batch-129-2026-12-05.json /tmp/playmancer-129.json
cmp /tmp/playmancer-129.json examples/catalog.multistore-129.real.json
node --test test/reviewed-mixed-129.test.js
```

Expected 129 distinct profiles, 128 supported-store-linked; 121 Steam, 23 Google Play and 19 itch.io links (163 destinations with overlap). All 127 prior games and 84 prior source records, including the reviewed Cyrillic and former-title aliases, remain unchanged. Two new sources; no new gameplay observations or ranking changes. Default remains the 127-profile Cyrillic snapshot. Separate exact observation/release binding and per-game receipt routing, browser title/URL search and historical replay, and default promotion are required.

The isolated source-function projection and screener passed with a restricted HTTPS URL adapter; native Node/build/browser acceptance is not claimed by that diagnostic.
