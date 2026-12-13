# Reviewed mixed storefront expansion: 166-profile candidate

Refs #268. Reviewed December 13, 2026 UTC. Base: `catalog.multistore-162.real.json` (blob `9360dc784165a77f29fc30a5d6a110e0640a5da5`, master `eba1f6e5460275feed94360f152b9dc62aa31805`).

- [Hand of Fate, Q19824691, revision 2571593408](https://www.wikidata.org/w/index.php?oldid=2571593408&title=Q19824691#P1733): direct Steam application ID 266510. [Official listing](https://store.steampowered.com/app/266510) confirms the 2015 Defiant Development standalone release and independent purchase, distinct from the sequel, DLC, and 1993 Kyrandia title.
- [Tropico 6, Q52521135, revision 2581711597](https://www.wikidata.org/w/index.php?oldid=2581711597&title=Q52521135#P1733): direct Steam application ID 492720. [Official listing](https://store.steampowered.com/app/492720) confirms the 2019 base release and independent purchase, excluding El Prez upgrade, soundtrack, DLC and collection.
- [Thea: The Awakening, Q71457380, revision 2543977689](https://www.wikidata.org/w/index.php?oldid=2543977689&title=Q71457380#P1733): direct Steam application ID 378720. [Official listing](https://store.steampowered.com/app/378720) confirms the 2015 PC release and independent purchase, excluding the demo and bundle. The already cataloged Thea 2 is a separate sequel, not an alias.
- [Empire: Total War, Q839088, revision 2514907265](https://www.wikidata.org/w/index.php?oldid=2514907265&title=Q839088#P1733): direct Steam application ID 10500. [Official listing](https://store.steampowered.com/app/10500) identifies the 2009 base application with a purchasable Definitive Edition package that includes the original and its DLC. Record the base application once, with its current storefront title as a reviewed alias; no separate DLC or package records.

Each pinned historical item was inspected for its top-level identifier, rather than a nested reference. [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only. No copied media, descriptions, reviews, region-specific install promise or inferred gameplay.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-162.real.json examples/reviewed-mixed-batch-166-2026-12-13.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-162.real.json examples/reviewed-mixed-batch-166-2026-12-13.json /tmp/playmancer-166.json
cmp /tmp/playmancer-166.json examples/catalog.multistore-166.real.json
node --test test/reviewed-mixed-166.test.js
```

Expected 166 profiles / 165 supported-store-linked; 158 Steam, 30 Google Play, 26 itch (214 destinations). All prior 162 games and 119 sources unchanged. No added gameplay facts or ranking change. Default remains 162; independent acceptance, exact binding and promotion remain required.

Exact-source V8 validation/importer/screener: 61 assertions passed with a restricted HTTPS fixture adapter. Native Node CLI, integrated build and browser NOT_RUN in this transaction. Require hosted Verify and later separate acceptance.
