# Reviewed mixed-store expansion: 112-profile candidate

Refs #268. Reviewed December 2, 2026. Base: `catalog.multistore-110.real.json` (blob `e6f568285c739169fea57a6d6f285c95ee8b17bb`).

| Base game | Canonical identity | Official storefront |
| --- | --- | --- |
| Your Big, Cute Monster Farm | [Q142313189, revision 2576247908](https://www.wikidata.org/w/index.php?title=Q142313189&oldid=2576247908#P1733) | [Steam 3659410](https://store.steampowered.com/app/3659410) |
| Writer's Rush | [Q124485776, revision 2523267709](https://www.wikidata.org/w/index.php?title=Q124485776&oldid=2523267709#P1733) | [Steam 2745800](https://store.steampowered.com/app/2745800) |

Both item pages exposed the exact top-level Steam application identifier and video-game identity. Both official Steam listings offered the released standalone game for purchase; the Monster Farm supporter pack is separate DLC, not a counted game. No device or regional availability guarantee. Crest and Talk to Strangers have matching released Steam/itch offers but their item claims were not independently readable in this pass. HEADLINER has matching official Steam/itch offers and corroborating references on Q62989339, but the standalone P1733 statement was not visible in the retrieved representation; hold all three pending exact claim verification. No unsupported substitution or inferred gameplay.

Only factual identifiers, titles and links under the [Wikidata structured-data policy](https://www.wikidata.org/wiki/Wikidata:Licensing). No copied descriptions, artwork, reviews, prices or inferred gameplay.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-110.real.json examples/reviewed-mixed-batch-2026-12-02c.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-110.real.json examples/reviewed-mixed-batch-2026-12-02c.json /tmp/playmancer-112.json
cmp /tmp/playmancer-112.json examples/catalog.multistore-112.real.json
node --test test/reviewed-mixed-112.test.js
```

Expected: 112 distinct profiles, 111 storefront-linked base games, 104 Steam / 21 Google Play / 14 itch.io (overlap). Preserve all 110 prior records and sources, historical versions and default 110. This candidate is not a bound release or live publication. Gameplay evidence remains unknown for both new profiles.

Opt-in release binding: catalog blob `2b79e37c33480c48242843dfe8251a1020633690`, observation blob `ec4d7a9a07d2d829a9e7a0e098e2424aa5df2f91`. Preserve the 30 reviewed profiles and 122 positive facts; 82 profiles remain unknown. Default remains 110. Candidate acceptance checks all five explorer pages, 88 mixed-store destinations and historical 110 replay at 390 and 1280 px.

```sh
node scripts/build-release.mjs _site-112 --candidate-112
python3 scripts/release-preflight.py _site-112 --candidate-112
python3 scripts/browser-mixed-112-acceptance.py
```
