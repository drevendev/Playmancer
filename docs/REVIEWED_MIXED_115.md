# Reviewed mixed-store expansion: 115-profile candidate

Refs #268. Reviewed December 3, 2026. Base: `catalog.multistore-112.real.json` (blob `2b79e37c33480c48242843dfe8251a1020633690`).

| Base game | Canonical identity (pinned entity revision) | Official storefronts |
| --- | --- | --- |
| Crest - an indirect god sim | [Q48812342 / 2572160008](https://www.wikidata.org/wiki/Special:EntityData/Q48812342.json?revision=2572160008) | [Steam](https://store.steampowered.com/app/341710), [itch.io](https://eatcreatesleep.itch.io/crest) |
| Talk to Strangers | [Q122342725 / 2518992433](https://www.wikidata.org/wiki/Special:EntityData/Q122342725.json?revision=2518992433) | [Steam](https://store.steampowered.com/app/963280), [itch.io](https://postmortempixels.itch.io/talk-to-strangers) |
| HEADLINER | [Q62989339 / 2543761216](https://www.wikidata.org/wiki/Special:EntityData/Q62989339.json?revision=2543761216) | [Steam](https://store.steampowered.com/app/680980), [itch.io](https://unboundcreations.itch.io/headliner) |

The December 2 independent evidence handoff verified each pinned entity revision and exactly one matching non-deprecated top-level P1733 statement (341710, 963280, 680980 respectively). The December 3 storefront recheck confirmed all six official offers, including standalone Steam purchase controls; the Crest supporter edition and HEADLINER + NoviNews bundle are not counted. The current reader could not independently retrieve the pinned JSON; the identity evidence relies on the earlier reviewed handoff, not on nested references in an HTML representation. Publisher crosswalks: [Crest developer itch listing](https://eatcreatesleep.itch.io/crest), [Post Mortem Pixels portfolio](https://postmortempixels.com/portfolio/talk-to-strangers/), [Unbound Creations project](https://unboundcreations.com/games/headliner/). No universal region/device availability claim.

Only factual identifiers, titles and links under [Wikidata's structured-data licensing policy](https://www.wikidata.org/wiki/Wikidata:Licensing). No copied artwork, descriptions, reviews, prices or inferred gameplay.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-112.real.json examples/reviewed-mixed-batch-2026-12-03a.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-112.real.json examples/reviewed-mixed-batch-2026-12-03a.json /tmp/playmancer-115.json
cmp /tmp/playmancer-115.json examples/catalog.multistore-115.real.json
node --test test/reviewed-mixed-115.test.js
```

Expected: 115 distinct profiles, 114 storefront-linked base games, 107 Steam / 21 Google Play / 17 itch.io (overlap). Preserve all 112 prior records and sources, historical versions and the default 112. All new gameplay evidence is unknown. This is an unbound catalog candidate, not a live publication.

Opt-in release binding: catalog blob `388c17c294a5d298276d7b5cce1a2788198941a7`, observation blob `4b106acd42a5f312366f6b2713ed086dbbe5c77a`. Preserve the 30 reviewed profiles and 122 positive facts; 85 profiles remain unknown. Default remains 112. Candidate acceptance checks all five explorer pages, 94 recorded storefront destinations and historical 112 replay at 390 and 1280 px.

```sh
node scripts/build-release.mjs _site-115 --candidate-115
python3 scripts/release-preflight.py _site-115 --candidate-115
python3 scripts/browser-mixed-115-acceptance.py
```
