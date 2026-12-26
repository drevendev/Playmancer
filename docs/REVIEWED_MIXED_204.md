# Reviewed mixed storefront expansion: 204-profile candidate

Refs #268. Reviewed December 26, 2026 UTC. Base: catalog.multistore-203.real.json (blob 1b39cb43642246fabbd209b9f9b1c788a102edf3, master b103c58a8bb92ead375a35e5a6e99414fbd57ab4).

- [Invisible, Inc., Q16267847 revision 2513323539](https://www.wikidata.org/w/index.php?oldid=2513323539&title=Q16267847#P1733): direct Steam identifier 243970 on pinned item. [Steam](https://store.steampowered.com/app/243970) shows a standalone acquisition action and full release May 12, 2015 (Wikidata records the earlier 2014 date; no release-year field is imported). Exclude Contingency Plan DLC, soundtrack and bundles as separate games.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identities; factual titles, identifiers and links only. No store media, descriptions, gameplay observations or universal availability claims.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-203.real.json examples/reviewed-mixed-batch-204-2026-12-26.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-203.real.json examples/reviewed-mixed-batch-204-2026-12-26.json /tmp/playmancer-204.json
cmp /tmp/playmancer-204.json examples/catalog.multistore-204.real.json
node --test test/reviewed-mixed-204.test.js
```

Expected 204 distinct profiles / 203 supported-store-linked; 196 Steam, 38 Google Play, 31 itch (265 unique destinations). All prior 203 games and 160 sources unchanged; new gameplay remains unknown. Default stays 203.

Isolated exact-source V8 replay with a restricted canonical HTTPS adapter passed 32 structural checks, including historical 201-to-203 byte equality, strict validation, receipt screening, unchanged prefix and duplicate/bundle rejection. Native Node CLI, integrated build and browser NOT_RUN locally. Require hosted checks and separate exact-head acceptance before binding/promotion. No ranking changes.
