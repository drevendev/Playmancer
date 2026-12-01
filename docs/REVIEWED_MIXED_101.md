# Reviewed mixed-store expansion: 101-profile staging candidate

Refs #268. Reviewed December 1, 2026. Base: `catalog.multistore-95.real.json` (blob `b5906e26843a02a787fe0b34825946f256c4064a`).

| Base game | Canonical identity | Official storefronts |
| --- | --- | --- |
| Battle Brothers | [Q29900399](https://www.wikidata.org/wiki/Q29900399) | [Steam 365360](https://store.steampowered.com/app/365360) |
| Two Point Campus | [Q108858817](https://www.wikidata.org/wiki/Q108858817) | [Steam 1649080](https://store.steampowered.com/app/1649080) |
| My Time at Portia | [Q61046582](https://www.wikidata.org/wiki/Q61046582) | [Steam 666140](https://store.steampowered.com/app/666140) |
| Pentiment | [Q112432074](https://www.wikidata.org/wiki/Q112432074) | [Steam 1205520](https://store.steampowered.com/app/1205520) |
| while True: learn() | [Q110668476](https://www.wikidata.org/wiki/Q110668476) | [Steam 619150](https://store.steampowered.com/app/619150), [Google Play](https://play.google.com/store/apps/details?id=com.nival.wtlm) |
| Knights of Pen and Paper 2 | [Q39053451](https://www.wikidata.org/wiki/Q39053451) | [Steam 310060](https://store.steampowered.com/app/310060), [Google Play](https://play.google.com/store/apps/details?id=com.paradoxplaza.kopp2) |

The exact Wikidata items corroborate the Steam identifiers, and the two mobile package identifiers are recorded on the respective items. Battle Brothers, Two Point Campus, My Time at Portia, while True: learn() and Knights of Pen and Paper 2 showed standalone Steam purchase actions on December 1. Pentiment's direct listing returned an age gate; the [indexed official Steam listing](https://store.steampowered.com/app/1205520/Pentiment/) corroborates its standalone offer, not a fresh purchase or regional guarantee. Google Play showed a purchase action for while True: learn() (Luden.io) and an install action for Knights of Pen & Paper 2: RPG (Northica). The latter's stable legacy package matches the Wikidata item and [Northica support](https://northicagames.com/support) corroborates the mobile title. Store-specific features, prices and availability are not transferred between platforms. Bundles, soundtrack and DLC are not separate base games.

Hammerting's Steam base offer was confirmed, but the canonical Wikidata item's P1733 could not be refreshed independently, including its pinned revision. It is not admitted in this batch. No other unverified mobile listing is included.

Only factual identifiers, titles and links are admitted under the existing [Wikidata structured-data policy](https://www.wikidata.org/wiki/Wikidata:Licensing); no copied descriptions, artwork, reviews, prices or inferred gameplay metadata.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-95.real.json examples/reviewed-mixed-batch-2026-12-01b.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-95.real.json examples/reviewed-mixed-batch-2026-12-01b.json /tmp/playmancer-101.json
cmp /tmp/playmancer-101.json examples/catalog.multistore-101.real.json
node --test test/reviewed-mixed-101.test.js
```

Expected: 101 distinct profiles, 100 storefront-linked base games, 93 Steam / 19 Google Play / 12 itch.io (overlap). All 95 previous profiles and sources remain unchanged. The previous 95 snapshot remains immutable and reproducible with `--candidate-95`. Ranking and reviewed gameplay evidence remain unchanged; share versions are not silently migrated.

Default release binding: catalog blob `e5e5e1229faeb282c7b89563dc9b31c9358989ca`, observation blob `4d9cb4ff3751df92ab60f7833f2009c91c10df02`. Preserve 30 reviewed profiles, 30 receipts and 122 positive facts; 71 profiles remain unknown. The default release configuration selects 101; public delivery requires exact hosted verification. The browser acceptance exercises 24/24/24/24/5 explorer pages, 73 official destinations, evidence and historical 95 replay at 390 and 1280 px.

```sh
node scripts/build-release.mjs _site-101 --candidate-101
python3 scripts/release-preflight.py _site-101 --candidate-101
python3 scripts/browser-mixed-101-acceptance.py
```
