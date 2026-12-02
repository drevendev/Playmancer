# Reviewed mixed-store expansion: 107-profile release

Refs #268. Reviewed December 2, 2026. Base: `catalog.multistore-104.real.json` (blob `235238b50f27fb54185bdea7eda50c5fda13e2cd`).

| Base game | Canonical identity | Official storefronts |
| --- | --- | --- |
| Rebuild 3: Gangs of Deadsville | [Q23795638](https://www.wikidata.org/wiki/Q23795638#P1733) | [Steam 257170](https://store.steampowered.com/app/257170), [itch.io](https://northwaygames.itch.io/rebuild3), [Google Play](https://play.google.com/store/apps/details?id=air.com.sarahnorthway.rebuild3) |
| Terra Nil | [Q86497383](https://www.wikidata.org/wiki/Q86497383#P1733) | [Steam 1593030](https://store.steampowered.com/app/1593030), [itch.io](https://devolverdigital.itch.io/terra-nil) |
| Factory Town | [Q109647700](https://www.wikidata.org/wiki/Q109647700#P1733) | [Steam 860890](https://store.steampowered.com/app/860890) |

Direct Wikidata items showed matching P1733 claims. Each official Steam listing had a released base-game purchase action distinct from its bundles or deluxe content. The Northway Games itch listing is released and offers the full downloadable game; the matching Northway Google Play listing has a Buy action. The Devolver/Free Lives Terra Nil itch listing is released and offers the full 2023 game; do not conflate the earlier prototype. No Android listing is admitted for Terra Nil. Factory Town's [developer itch listing](https://easmussen.itch.io/factory-town) currently says In development; defer that alternate link rather than infer its release status from Steam. Factory Town Idle and Factory Town 2 are not included. Acquisition observations are not guarantees of device or regional availability.

Randal's Monday and Secret Government still have independently readable standalone Steam offers, but the canonical Wikidata direct item and historical revision reads were unavailable in this review; the year reports did not expose a clickable item or exact P1733 claim. Keep the two deferred as in REVIEWED_MIXED_104.md.

Only factual identifiers, titles and links are admitted under the existing [Wikidata structured-data policy](https://www.wikidata.org/wiki/Wikidata:Licensing). No copied descriptions, artwork, reviews, prices, or inferred gameplay metadata.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-104.real.json examples/reviewed-mixed-batch-2026-12-02a.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-104.real.json examples/reviewed-mixed-batch-2026-12-02a.json /tmp/playmancer-107.json
cmp /tmp/playmancer-107.json examples/catalog.multistore-107.real.json
node --test test/reviewed-mixed-107.test.js
```

Expected: 107 distinct profiles, 106 storefront-linked base games, 99 Steam / 20 Google Play / 14 itch.io (overlap). All 104 previous profiles and sources remain unchanged. The previous 104 snapshot remains immutable and reproducible with `--candidate-104`. Ranking and reviewed gameplay evidence remain unchanged; share versions are not silently migrated.

Default release binding: catalog blob `43f70ce45f821465ab5e985b5fde59818f01e29c`, observation blob `de27f0ac2ed5483516e37a8c3eda155edc69b78e`. Preserve 30 reviewed profiles, 30 receipts and 122 positive facts; 77 profiles remain unknown. The default release configuration selects 107; public delivery requires exact hosted verification. Browser acceptance exercises 24/24/24/24/11 explorer pages, 82 reviewed storefront destinations, evidence and historical 104 replay at 390 and 1280 px.

```sh
node scripts/build-release.mjs _site-107 --candidate-107
python3 scripts/release-preflight.py _site-107 --candidate-107
python3 scripts/browser-mixed-107-acceptance.py
```
