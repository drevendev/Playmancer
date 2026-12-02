# Reviewed mixed-store expansion: 110-profile release

Refs #268. Reviewed December 2, 2026. Base: `catalog.multistore-107.real.json` (blob `43f70ce45f821465ab5e985b5fde59818f01e29c`).

| Base game / current storefront title | Canonical identity | Official storefronts |
| --- | --- | --- |
| Game Dev Story | [Q5519847](https://www.wikidata.org/wiki/Q5519847#P1733) | [Steam 1847240](https://store.steampowered.com/app/1847240), [Google Play](https://play.google.com/store/apps/details?id=net.kairosoft.android.gamedev3en) |
| Mount & Blade | [Q901362](https://www.wikidata.org/wiki/Q901362#P1733) | [Steam 22100](https://store.steampowered.com/app/22100) |
| Ara: History Untold Anniversary Edition | [Q112618504](https://www.wikidata.org/wiki/Q112618504#P1733) | [Steam 2021880](https://store.steampowered.com/app/2021880) |

The exact Steam identifiers and independently readable released standalone purchase offers were checked. Game Dev Story also has matching P3418 and a Kairosoft Google Play purchase listing for the full game; the alternate package ending in L and Game Dev Tycoon are not the same entry. Mount & Blade is the original 2008 game, not Bannerlord or Warband (the latter's official listing describes a standalone expansion; defer pending explicit eligibility). Ara's current storefront offers the Anniversary Edition under the original 2021880 base application and retains the 2024 release date; count it once under the original QID, excluding its separately listed DLC and leader packs. Acquisition observations do not guarantee device or regional availability.

Randal's Monday and Secret Government remain deferred under the existing identity gate: released Steam offers are readable, but the exact item and historical entity responses remain unavailable in this review. Their year reports show matching titles without accessible exact P1733 claims. No invented identity, alternative unsupported source or metadata inference.

Only factual identifiers, titles and links are admitted under the [Wikidata structured-data policy](https://www.wikidata.org/wiki/Wikidata:Licensing). No copied descriptions, artwork, reviews, prices, or inferred gameplay metadata.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-107.real.json examples/reviewed-mixed-batch-2026-12-02b.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-107.real.json examples/reviewed-mixed-batch-2026-12-02b.json /tmp/playmancer-110.json
cmp /tmp/playmancer-110.json examples/catalog.multistore-110.real.json
node --test test/reviewed-mixed-110.test.js
```

Expected: 110 distinct profiles, 109 storefront-linked base games, 102 Steam / 21 Google Play / 14 itch.io (overlap). All 107 previous profiles and sources remain unchanged. The previous 107 snapshot remains immutable and reproducible with `--candidate-107`. Ranking and reviewed gameplay evidence remain unchanged; share versions are not silently migrated.

Default release binding: catalog blob `e6f568285c739169fea57a6d6f285c95ee8b17bb`, observation blob `d7abe41e89dce8baefbe38a6c99750a632d91c96`. Preserve 30 reviewed profiles, 30 receipts and 122 positive facts; 80 profiles remain unknown. The default release configuration selects 110; public delivery requires exact hosted verification. Browser acceptance exercises 24/24/24/24/14 explorer pages, 86 reviewed storefront destinations, the ambiguous Mount & Blade title and exact store identities, and historical 107 replay at 390 and 1280 px.

```sh
node scripts/build-release.mjs _site-110 --candidate-110
python3 scripts/release-preflight.py _site-110 --candidate-110
python3 scripts/browser-mixed-110-acceptance.py
```
