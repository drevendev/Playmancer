# Reviewed mixed-store expansion: 116-profile candidate

Refs #268. Reviewed December 3, 2026. Base: `catalog.multistore-115.real.json` (blob `388c17c294a5d298276d7b5cce1a2788198941a7`).

| Base game | Canonical identity | Official storefronts |
| --- | --- | --- |
| Everything is Crab | [Q135075635 / 2570651811](https://www.wikidata.org/w/index.php?title=Q135075635&oldid=2570651811) | [Steam](https://store.steampowered.com/app/3526710), [Google Play](https://play.google.com/store/apps/details?id=com.SecretModeLimited.EverythingisCrab) |

The independent evidence handoff recorded the pinned top-level Steam ID 3526710. Current item readback confirms the same revision and title, but the pinned EntityData JSON could not be retrieved in this review context; nested references are not treated as an independent top-level verification. The December 3 Steam listing has a standalone base-game purchase, distinct from the Supporter Edition and bundles. [Secret Mode's November 24 mobile release announcement](https://www.wearesecretmode.com/news/everything-is-crab-mobile-launch) confirms the full Android port of the PC game; Google Play displays a purchase control under Secret Mode Ltd. Both listings identify one base game; preserve the case-sensitive Android package. No universal region or device availability claim.

Only factual identifiers, titles and links under [Wikidata's structured-data licensing policy](https://www.wikidata.org/wiki/Wikidata:Licensing). No copied artwork, descriptions, reviews, prices or inferred gameplay.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-115.real.json examples/reviewed-mixed-batch-2026-12-03b.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-115.real.json examples/reviewed-mixed-batch-2026-12-03b.json /tmp/playmancer-116.json
cmp /tmp/playmancer-116.json examples/catalog.multistore-116.real.json
node --test test/reviewed-mixed-116.test.js
```

Expected: 116 distinct profiles, 115 storefront-linked base games, 108 Steam / 22 Google Play / 17 itch.io (overlap). All 115 prior records and sources retained. The candidate adds no gameplay evidence and leaves the default 115 unchanged. This is an unbound catalog candidate; release binding, browser verification and independent default promotion remain separate.

Opt-in release binding: catalog blob `79c22efcc2955e7b7c43ada084ee00989f33c155`, observation blob `61f38424b65092a243061ed23029685f30dad5bc`. Preserve the 30 reviewed profiles and 122 positive facts; 86 profiles remain unknown. Default remains 115. Candidate acceptance checks all five explorer pages, 96 recorded storefront destinations and historical 115 replay at 390 and 1280 px.

```sh
node scripts/build-release.mjs _site-116 --candidate-116
python3 scripts/release-preflight.py _site-116 --candidate-116
python3 scripts/browser-mixed-116-acceptance.py
```
