# Reviewed mixed storefront expansion: 125-profile candidate

Refs #268. Reviewed December 4, 2026. Base: `catalog.multistore-122.real.json` (blob `5f3975271fd2308b01c68e91a3e5985f87d2bddc`).

- **UnderRail**: [Q18758128, revision 2571708616](https://www.wikidata.org/w/index.php?title=Q18758128&oldid=2571708616#P1733) records direct P1733=250520; [Q131428020](https://www.wikidata.org/wiki/Q131428020) redirects to the canonical item and is retained as a reserved external ID. [Steam 250520](https://store.steampowered.com/app/250520) has a standalone purchase option and December 18, 2015 release. Expedition and Heavy Duty are excluded.
- **Going Medieval**: [Q106967668, revision 2518971030](https://www.wikidata.org/w/index.php?title=Q106967668&oldid=2518971030#P1733) records direct P1733=1029780. [Steam 1029780](https://store.steampowered.com/app/1029780) has a standalone purchase option and March 17, 2026 full release. Demo, soundtrack and supporter pack are excluded.
- **Golf Club Nostalgia**: [Q97212081, revision 2549943230](https://www.wikidata.org/w/index.php?title=Q97212081&oldid=2549943230#P1733) records direct P1733=1556870 under the former title Golf Club: Wasteland. [Steam 1556870](https://store.steampowered.com/app/1556870) offers the base game under its current title with September 3, 2021 release. One profile, not a second edition or game. The former title is recorded here; the current append-only receipt schema does not import textual aliases.

Only factual identifiers and links are admitted, under the [Wikidata CC0 policy](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identity and factual official links. No copied descriptions, media, reviews or inferred gameplay facts. No device or regional acquisition guarantee.

Reproduce with a new output path:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-122.real.json examples/reviewed-mixed-batch-125-2026-12-04.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-122.real.json examples/reviewed-mixed-batch-125-2026-12-04.json /tmp/playmancer-125.json
cmp /tmp/playmancer-125.json examples/catalog.multistore-125.real.json
node --test test/reviewed-mixed-125.test.js
```

Expected 125 distinct base profiles, 124 supported-store-linked; 117 Steam, 23 Google Play and 18 itch.io links (158 destinations with overlap). All 122 prior games and 77 source receipts remain identical. Default remains 122. Separate release binding, browser acceptance at 390/1280, historical 122 replay and default promotion are required.
