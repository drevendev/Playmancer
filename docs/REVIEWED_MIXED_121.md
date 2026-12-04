# Reviewed mixed storefront expansion: 121-profile candidate

Refs #268. Reviewed December 4, 2026. Base: `catalog.multistore-119.real.json` (blob `bfee34b1da49a0f162879bc6489a5ba9dd79b381`).

| Base game | Identity evidence | Official storefronts |
| --- | --- | --- |
| Emily is Away | [Q21775720, revision 2576104465](https://www.wikidata.org/w/index.php?title=Q21775720&oldid=2576104465#P1733) | [Steam 417860](https://store.steampowered.com/app/417860), [itch.io](https://kyleseeley23.itch.io/emilyisaway) |
| Everlasting Summer | [Q16273544, revision 2571039783](https://www.wikidata.org/w/index.php?title=Q16273544&oldid=2571039783#P1733) | [Steam 331470](https://store.steampowered.com/app/331470) |

Direct item pages show top-level P1733 matching the exact Steam identifiers and the page footer revisions above. Both Steam pages showed standalone Play Game controls. The developer's released Emily is Away itch.io listing offers downloads and links to the Steam release; these are two links for one game. No claim of installation or availability in all regions. Warband (48700) was deferred because its item also classifies it as an expansion; Power & Revolution 2019 Edition (1029630) was deferred pending independent canonical identity verification. No source descriptions, images, reviews, prices or inferred gameplay fields are imported. Factual structured identifiers follow [Wikidata's CC0 policy](https://www.wikidata.org/wiki/Wikidata:Licensing).

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-119.real.json examples/reviewed-mixed-batch-2026-12-04.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-119.real.json examples/reviewed-mixed-batch-2026-12-04.json /tmp/playmancer-121.json
cmp /tmp/playmancer-121.json examples/catalog.multistore-121.real.json
node --test test/reviewed-mixed-121.test.js
```

Expected: 121 distinct profiles, 120 with supported storefront links (113 Steam / 22 Google Play / 18 itch.io, with overlap). All previous records and source receipts retained; unreviewed features remain null. Candidate only, default remains 119. Independent review, opt-in release binding, browser checks and separate default promotion remain required.

Opt-in release binding: catalog blob `5371d9bedbfcc6f968eb2e755f11f7b7a0430615`, observation blob `5059b0d9618f1d2004e6679ec0cac0b800d91b0d`. Preserve the 30 reviewed profiles and 122 positive facts; 91 profiles remain unknown. Default remains 119. Candidate acceptance checks all six explorer pages, 102 recorded storefront destinations and historical 119 replay at 390 and 1280 px.

```sh
node scripts/build-release.mjs _site-121 --candidate-121
python3 scripts/release-preflight.py _site-121 --candidate-121
python3 scripts/browser-mixed-121-acceptance.py
```
