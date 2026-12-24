# Reviewed mixed storefront expansion: 201-profile candidate

Refs #268. Reviewed December 24, 2026 UTC. Base: catalog.multistore-200.real.json (blob ef926f3ec463b3f8adbb36c40cde1a2cec2da6ea, master c28b4f9bc6eb1b5e9292eaddfbe7a66fc659c7f3).

- [VVVVVV, Q5766 revision 2550129134](https://www.wikidata.org/w/index.php?oldid=2550129134&title=Q5766#P1733): direct Steam identifier 70300 and itch URL verified in the historical item. [Q130720448](https://www.wikidata.org/wiki/Q130720448) and [Q130731809](https://www.wikidata.org/wiki/Q130731809) explicitly redirect to Q5766. [Steam](https://store.steampowered.com/app/70300) has a standalone purchase action; [developer itch](https://terrycavanagh.itch.io/vvvvvv) identifies the released full game, includes direct downloads and a Steam key. One base game, not a separate demo or port. No Google Play admission or device-compatibility claim.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identities; factual titles, identifiers and links only. No store media, descriptions, gameplay observations or universal availability claims.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-200.real.json examples/reviewed-mixed-batch-201-2026-12-24.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-200.real.json examples/reviewed-mixed-batch-201-2026-12-24.json /tmp/playmancer-201.json
cmp /tmp/playmancer-201.json examples/catalog.multistore-201.real.json
node --test test/reviewed-mixed-201.test.js
```

Expected 201 distinct profiles / 200 supported-store-linked; 193 Steam, 38 Google Play, 31 itch (262 unique destinations). All prior 200 games and 157 sources unchanged; new gameplay remains unknown. Default stays 200.

Isolated exact-source V8 replay with a restricted canonical HTTPS adapter passed 35 structural checks, including historical 198-to-200 byte equality, strict validation, receipt screening, unchanged prefix and duplicate/bundle rejection. Native Node CLI, integrated build and browser NOT_RUN in this wake. Require hosted checks and separate exact-head acceptance before binding/promotion. No ranking changes.
