# Reviewed mixed storefront expansion: 196-profile candidate

Refs #268. Reviewed December 23, 2026 UTC. Base: `catalog.multistore-195.real.json` (blob `b2868607f8ff632d7042d7562a8f060973365a5f`, master `03df14b9c48b87371d094c53f2fc3ba77e8de206`).

- [Luck be a Landlord, Q116153620, revision 2536707935](https://www.wikidata.org/w/index.php?oldid=2536707935&title=Q116153620#P1733): independently opened the historical item through its permanent link, confirming the direct Steam application ID 1404850 (not a nested reference).
- [Developer press kit](https://trampolinetales.com/lbal/presskit) links all three storefronts and confirms the 2023 full PC/mobile releases. [Steam](https://store.steampowered.com/app/1404850) has a standalone purchase; [itch.io](https://trampolinetales.itch.io/luck-be-a-landlord) offers released downloadable full game files and a Steam key, separately from demo files; [Google Play](https://play.google.com/store/apps/details?id=com.trampolinetales.lbal) lists TrampolineTales and a Buy control. Mobile and itch identifiers are first-party storefront/developer evidence, not attributed to Wikidata. One base game, no separate demo, soundtrack or bundle. No installation or universal availability claim.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only. No gameplay, copied media or descriptions inferred.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-195.real.json examples/reviewed-mixed-batch-196-2026-12-23.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-195.real.json examples/reviewed-mixed-batch-196-2026-12-23.json /tmp/playmancer-196.json
cmp /tmp/playmancer-196.json examples/catalog.multistore-196.real.json
node --test test/reviewed-mixed-196.test.js
```

Expected 196 distinct profiles / 195 supported-store-linked; 188 Steam, 38 Google Play, 29 itch (255 unique destinations). All prior 195 games and 152 sources unchanged; new gameplay remains unknown. Default remains 195.

Exact-source isolated V8 structural replay with restricted canonical HTTPS adapter: 27 checks passed including historical 194-to-195 byte equality, unchanged prior records, three distinct links and duplicate/bundle rejection. Native Node CLI, integrated build and browser NOT_RUN locally; require hosted checks and separate exact-head acceptance before binding/promotion. No ranking changes.
