# Reviewed Steam expansion: 119-profile candidate

Refs #268. Reviewed December 3, 2026. Base: `catalog.multistore-116.real.json` (blob `79c22efcc2955e7b7c43ada084ee00989f33c155`).

| Base game | Previously independently verified identity revision | Official storefront |
| --- | --- | --- |
| Hammerting | [Q107718792 / 2519288509](https://www.wikidata.org/w/index.php?title=Q107718792&oldid=2519288509) | [Steam 760650](https://store.steampowered.com/app/760650) |
| Secret Government | [Q106804267 / 2519319578](https://www.wikidata.org/w/index.php?title=Q106804267&oldid=2519319578) | [Steam 946990](https://store.steampowered.com/app/946990) |
| Randal's Monday | [Q22019736 / 2576375027](https://www.wikidata.org/w/index.php?title=Q22019736&oldid=2576375027) | [Steam 314810](https://store.steampowered.com/app/314810) |

The independent evidence handoff records each pinned top-level P1733 value. On December 3 the three official Steam pages again displayed standalone acquisition controls. Hammerting's 2020 early-access date and 2021 full release refer to the same app; Secret Government's standalone offer is distinct from its Deluxe bundle; Randal's Monday includes extras with the base purchase and is distinct from the publisher bundle. Wikidata's [2014 report](https://www.wikidata.org/wiki/Wikidata:WikiProject_Video_games/Reports/Year/2014), [2021 report](https://www.wikidata.org/wiki/Wikidata:WikiProject_Video_games/Reports/Year/2021) and [Peninsular Spanish report](https://www.wikidata.org/wiki/Wikidata:WikiProject_Video_games/Reports/Language/Peninsular_Spanish) corroborate the titles and release context. Direct item, pinned permalink and EntityData retrieval were unavailable in this run; the report rows alone do not prove top-level P1733. The candidate relies on the earlier independent exact-revision receipts, not on a new direct verification. Recheck that evidence during independent acceptance. No universal availability claim.

Use factual titles, identifiers and links only, consistent with [Wikidata's structured-data licensing policy](https://www.wikidata.org/wiki/Wikidata:Licensing). No copied descriptions, artwork, reviews, prices, gameplay assertions, or additional storefronts. Unknown mechanics, themes, platforms and co-op stay unknown.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-116.real.json examples/reviewed-mixed-batch-2026-12-03c.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-116.real.json examples/reviewed-mixed-batch-2026-12-03c.json /tmp/playmancer-119.json
cmp /tmp/playmancer-119.json examples/catalog.multistore-119.real.json
node --test test/reviewed-mixed-119.test.js
```

Expected: 119 distinct profiles, 118 storefront-linked base games, 111 Steam / 22 Google Play / 17 itch.io (overlap). All 116 previous records and sources retained. This is an unbound catalog candidate, not the public release. The default remains 116; separate release binding, browser checks and independent promotion remain required.

Opt-in release binding: catalog blob `bfee34b1da49a0f162879bc6489a5ba9dd79b381`, observation blob `1d4a90b2dccd9839771bfbb2b5a382e31facbe6a`. Preserve the 30 reviewed profiles and 122 positive facts; 89 profiles remain unknown. Default remains 116. Candidate acceptance checks all five explorer pages, 99 recorded storefront destinations and historical 116 replay at 390 and 1280 px.

```sh
node scripts/build-release.mjs _site-119 --candidate-119
python3 scripts/release-preflight.py _site-119 --candidate-119
python3 scripts/browser-mixed-119-acceptance.py
```
