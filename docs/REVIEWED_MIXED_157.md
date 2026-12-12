# Reviewed mixed storefront expansion: 157-profile candidate

Refs #268. Reviewed December 12, 2026. Base: `catalog.multistore-156.real.json` (blob `1cf91c9f764ad9d9abe055aaffd0f572004bc7f6`, master `d1a2e0dc5568be3b4cbe1c0aecc1f999e3a1bc52`).

- [Pathfinder: Kingmaker, Q39059386, revision 2553703906](https://www.wikidata.org/w/index.php?oldid=2553703906&title=Q39059386#P1733): direct Steam application ID under Identifiers is 640820. [Official Steam listing](https://store.steampowered.com/app/640820) identifies the released base game (September 25, 2018), explicitly offers the base game, and displays the reviewed alias Pathfinder: Kingmaker — Enhanced Plus Edition. Count the original and updated title once; exclude the Imperial Edition bundle, DLC and distinct sequel. No installation or universal availability claim.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual identifiers, titles and links only. No copied media, descriptions, reviews or inferred gameplay.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-156.real.json examples/reviewed-mixed-batch-157-2026-12-12.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-156.real.json examples/reviewed-mixed-batch-157-2026-12-12.json /tmp/playmancer-157.json
cmp /tmp/playmancer-157.json examples/catalog.multistore-157.real.json
node --test test/reviewed-mixed-157.test.js
```

Expected 157 profiles, 156 supported-store-linked; 149 Steam, 30 Google Play, 25 itch (204 destinations). All prior 156 games and 113 sources unchanged. No added gameplay facts or ranking change. Default remains 156; independent acceptance, exact binding and promotion remain required.

Exact-source V8 validation/importer/screener checks passed (restricted HTTPS adapter); native Node CLI, integrated build and browser NOT_RUN in this transaction. Require hosted Verify and later separate acceptance.
