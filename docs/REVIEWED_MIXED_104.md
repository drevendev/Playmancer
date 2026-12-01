# Reviewed mixed-store expansion: 104-profile staging candidate

Refs #268. Reviewed December 1, 2026. Base: `catalog.multistore-101.real.json` (blob `e5e5e1229faeb282c7b89563dc9b31c9358989ca`).

| Base game | Canonical identity | Official storefront |
| --- | --- | --- |
| Swag and Sorcery | [Q68348539](https://www.wikidata.org/wiki/Q68348539#P1733) | [Steam 929010](https://store.steampowered.com/app/929010) |
| Gamedec - Definitive Edition | [Q106960062](https://www.wikidata.org/wiki/Q106960062#P1733) | [Steam 917720](https://store.steampowered.com/app/917720) |
| Godhood | [Q106561137](https://www.wikidata.org/wiki/Q106561137#P1733) | [Steam 917150](https://store.steampowered.com/app/917150) |

All three direct Wikidata items showed matching P1733 identifiers, and the Steam listings showed a release date and standalone purchase action on December 1. Gamedec's current base listing is titled Gamedec - Definitive Edition; the structured item identifies the same AppID and title. Its Digital Deluxe bundle is not counted. Godhood's separate deluxe bundle is not counted. Storefront offers are observations, not promises of regional availability. No alternate stores or gameplay fields are inferred.

Randal's Monday (314810) and Secret Government (946990) showed standalone Steam offers, but the direct canonical Wikidata items could not be independently retrieved in this review. Their year reports corroborate titles and release dates, not the exact P1733 mapping. Both remain deferred rather than guessed. The mixed importer does not currently accept aliases; the verified Gamedec storefront title contains the base title and is used without a schema change.

Only factual identifiers, titles and links are admitted under the existing [Wikidata structured-data policy](https://www.wikidata.org/wiki/Wikidata:Licensing); no copied descriptions, artwork, reviews, prices or inferred gameplay metadata.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-101.real.json examples/reviewed-mixed-batch-2026-12-01c.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-101.real.json examples/reviewed-mixed-batch-2026-12-01c.json /tmp/playmancer-104.json
cmp /tmp/playmancer-104.json examples/catalog.multistore-104.real.json
node --test test/reviewed-mixed-104.test.js
```

Expected: 104 distinct profiles, 103 storefront-linked base games, 96 Steam / 19 Google Play / 12 itch.io (overlap). All 101 previous profiles and sources remain unchanged. The previous 101 snapshot remains immutable and reproducible with `--candidate-101`. Ranking and reviewed gameplay evidence remain unchanged; share versions are not silently migrated.

Default release binding: catalog blob `235238b50f27fb54185bdea7eda50c5fda13e2cd`, observation blob `73f07e192ea32125b05bfb38d29f7bad530a4966`. Preserve 30 reviewed profiles, 30 receipts and 122 positive facts; 74 profiles remain unknown. The default release configuration selects 104; public delivery requires exact hosted verification. Browser acceptance exercises 24/24/24/24/8 explorer pages, 76 reviewed storefront destinations, evidence and historical 101 replay at 390 and 1280 px.

```sh
node scripts/build-release.mjs _site-104 --candidate-104
python3 scripts/release-preflight.py _site-104 --candidate-104
python3 scripts/browser-mixed-104-acceptance.py
```
