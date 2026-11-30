# Reviewed mixed-store expansion: 90-profile staging candidate

Refs #268. Reviewed 2026-11-30. Base: `catalog.multistore-87.real.json` (blob `0d86b7cccf5dec124bcea433e33c291261a6f0b7`).

| Base game | Identity | Official storefront |
| --- | --- | --- |
| Space Rangers HD: A War Apart | [Q105629159](https://www.wikidata.org/wiki/Q105629159) | [Steam 214730](https://store.steampowered.com/app/214730) |
| Renowned Explorers: International Society | [Q22682109](https://www.wikidata.org/wiki/Q22682109) | [Steam 296970](https://store.steampowered.com/app/296970) |
| Terraformers | [Q111745409](https://www.wikidata.org/wiki/Q111745409) | [Steam 1244800](https://store.steampowered.com/app/1244800) |

All three exact Steam pages were reopened on November 30 and showed an independent base-game purchase action. Space Rangers HD is the standalone 2013 remaster, not Space Rangers 2 or a bundle; no separate edition or DLC is added. [Abbey Games' release announcement](https://abbeygames.com/blog/2015/09/02/renowned-explorers-released/) independently links Steam 296970. Terraformers is the 2023 base release, not a DLC or Complete Edition.

The November 29 direct-item review recorded matching P1733 identifiers for all three. On November 30 the [Renowned Explorers item](https://www.wikidata.org/wiki/Q22682109#P1733) was also read successfully through its Wikimedia sitelink and confirmed 296970. Direct refreshes of the other two Wikidata items were unavailable; their earlier recorded item matches are corroborated by the exact title/QID/AppID crosswalks in [Space Rangers HD](https://ludoteca.dev/juego/space-rangers-hd-a-war-apart) and [Terraformers](https://ludoteca.dev/juego/terraformers). These crosswalks are corroboration only, not a new catalog feed or a claim of rights to their content.

Only factual identity/title/link fields are admitted; see [Wikidata structured-data license](https://www.wikidata.org/wiki/Wikidata:Licensing). No descriptions, reviews, art, prices, or gameplay attributes imported. Regional and device-specific availability remain unverified.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-87.real.json examples/reviewed-mixed-batch-2026-11-30a.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-87.real.json examples/reviewed-mixed-batch-2026-11-30a.json /tmp/playmancer-90.json
cmp /tmp/playmancer-90.json examples/catalog.multistore-90.real.json
node --test test/reviewed-mixed-90.test.js
```

Expected: 90 distinct profiles, 89 linked base games, 82 Steam / 17 Google Play / 12 itch.io (overlap). Previous 87 profiles and sources are preserved. The previous 87 snapshot remains immutable and reproducible with `--candidate-87`. Ranking and reviewed gameplay evidence remain unchanged; share versions are not silently migrated.

Default release binding: catalog blob `cab01c1fc86a0ef080d4606f34a93e002bbe531b`, observation blob `253597b07f238b5fffa8cc6d01c59192cdc84049`. Preserve 30 reviewed profiles, 30 receipts and 122 positive facts; 60 profiles remain unknown. The default release configuration selects 90; public delivery requires exact hosted verification. The browser acceptance exercises 24/24/24/18 explorer pages, 60 official destinations, evidence and historical 87 replay at 390 and 1280 px.

```sh
node scripts/build-release.mjs _site-90 --candidate-90
python3 scripts/release-preflight.py _site-90 --candidate-90
python3 scripts/browser-mixed-90-acceptance.py
```
