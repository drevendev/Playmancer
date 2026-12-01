# Reviewed mixed-store expansion: 95-profile staging candidate

Refs #268. Reviewed December 1, 2026. Base: `catalog.multistore-90.real.json` (blob `cab01c1fc86a0ef080d4606f34a93e002bbe531b`).

| Base game | Identity | Official storefront |
| --- | --- | --- |
| Ropuka's Idle Island | [Q135072546](https://www.wikidata.org/wiki/Q135072546) | [Steam 3416070](https://store.steampowered.com/app/3416070) |
| Sid Meier's Civilization V | [Q2385](https://www.wikidata.org/wiki/Q2385) | [Steam 8930](https://store.steampowered.com/app/8930) |
| Kingdom Come: Deliverance | [Q15408545](https://www.wikidata.org/wiki/Q15408545) | [Steam 379430](https://store.steampowered.com/app/379430) |
| Anno 1800 | [Q52432849](https://www.wikidata.org/wiki/Q52432849) | [Steam 916440](https://store.steampowered.com/app/916440) |
| Against the Storm | [Q111962863](https://www.wikidata.org/wiki/Q111962863) | [Steam 1336490](https://store.steampowered.com/app/1336490) |

The exact Steam pages were checked on December 1 for the five released base titles. Ropuka, Civilization V, Anno 1800 and Against the Storm showed standalone purchase actions. Kingdom Come's title was retrieved directly; a subsequent request returned an age gate, so standalone purchase is corroborated by the indexed first-party [Steam listing](https://store.steampowered.com/app/379430/Kingdom_Come_Deliverance/?curator_clanid=32093928), not a newly completed transaction or a regional availability guarantee. Royal, Complete, Gold and Annoversary bundles and the Against the Storm demo are not additional games.

The four English Wikidata items and the [localized Against the Storm item](https://www.wikidata.org/wiki/Q111962863?uselang=zh-hans) corroborate the exact titles and Steam IDs. Hammerting's exact Steam listing showed a purchase action, but direct canonical-item refresh was unavailable; it remains outside this batch.

Only factual identity/title/link fields are admitted under the existing [Wikidata structured-data policy](https://www.wikidata.org/wiki/Wikidata:Licensing). No copied descriptions, artwork, reviews, prices or inferred gameplay metadata. Regional/device availability is unverified.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-90.real.json examples/reviewed-mixed-batch-2026-12-01a.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-90.real.json examples/reviewed-mixed-batch-2026-12-01a.json /tmp/playmancer-95.json
cmp /tmp/playmancer-95.json examples/catalog.multistore-95.real.json
node --test test/reviewed-mixed-95.test.js
```

Expected: 95 distinct profiles, 94 storefront-linked base games, 87 Steam / 17 Google Play / 12 itch.io (overlap). All 90 previous profiles and sources remain unchanged. The previous 90 snapshot remains immutable and reproducible with `--candidate-90`. Ranking and reviewed gameplay evidence remain unchanged; share versions are not silently migrated.

Default release binding: catalog blob `b5906e26843a02a787fe0b34825946f256c4064a`, observation blob `4d799921acd4aecb83e5d3daa3d46df231731687`. Preserve 30 reviewed profiles, 30 receipts and 122 positive facts; 65 profiles remain unknown. The default release configuration selects 95; public delivery requires exact hosted verification. The browser acceptance exercises 24/24/24/23 explorer pages, 65 official destinations, evidence and historical 90 replay at 390 and 1280 px.

```sh
node scripts/build-release.mjs _site-95 --candidate-95
python3 scripts/release-preflight.py _site-95 --candidate-95
python3 scripts/browser-mixed-95-acceptance.py
```
