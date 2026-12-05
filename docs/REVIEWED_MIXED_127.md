# Reviewed mixed storefront expansion: 127-profile candidate

Refs #268. Reviewed December 5, 2026. Base: `catalog.multistore-125.real.json` (blob `56c382d26d4d2f74fac3f81f98a9f57528c37e0c`).

- [Beacon Pines (Q114107494, revision 2523292663)](https://www.wikidata.org/w/index.php?title=Q114107494&oldid=2523292663#P1733) records direct P1733=1269640. [Steam](https://store.steampowered.com/app/1269640) offers the standalone game, released September 22, 2022. [Developer itch.io listing](https://hidingspot.itch.io/beacon-pines) identifies the released Windows game, publisher Fellow Traveller, full paid download and Steam link. One profile, two stores; no artbook, soundtrack or demo counted.
- [Ampu-Tea (Q124062972, revision 2518605809)](https://www.wikidata.org/w/index.php?title=Q124062972&oldid=2518605809#P1733) records direct P1733=289090. [Steam](https://store.steampowered.com/app/289090) offers the standalone base game, released May 30, 2014.
- Apply the already reviewed [Golf Club: Wasteland former-title receipt](REVIEWED_ALIAS_ENRICHMENT.md) to the existing Golf Club Nostalgia profile before appending the new rows. Keep canonical ID, store link and feature data unchanged; retain its original source receipt. The intermediate alias version is a reproducible offline input, not a public version.

Only factual identifiers and official links, under the [Wikidata CC0 policy](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured data; no copied descriptions, media, reviews or inferred gameplay. No universal availability claim.

Reproduce with fresh output paths:
```sh
node scripts/enrich-reviewed-alias.mjs examples/catalog.multistore-125.real.json examples/reviewed-alias-enrichment-2026-12-05.json /tmp/playmancer-125-alias.json
node scripts/screen-reviewed-batch.mjs /tmp/playmancer-125-alias.json examples/reviewed-mixed-batch-127-2026-12-05.json
node scripts/import-reviewed-mixed.mjs /tmp/playmancer-125-alias.json examples/reviewed-mixed-batch-127-2026-12-05.json /tmp/playmancer-127.json
cmp /tmp/playmancer-127.json examples/catalog.multistore-127.real.json
node --test test/reviewed-mixed-127.test.js
```

Expected 127 profiles, 126 supported-store-linked; 119 Steam, 23 Google Play and 19 itch.io links (161 destinations with overlap). Existing 125 snapshot bytes remain unchanged. No new gameplay observations. Default remains 125. Separate exact observation/release binding and per-game receipt routing (including the alias source), browser title/alias/store search, historical 125 replay and default promotion are required.
