# Reviewed mixed storefront expansion: 174-profile candidate

Refs #268. Reviewed December 15, 2026 UTC. Base: `catalog.multistore-171.real.json` (blob `6657f4c29047a318db1182150ffb84605d6869dc`, master `1492dfdd40431a2a7359251b349a909f49fdec8c`).

- [Legion TD 2, Q109301883, revision 2373754716](https://www.wikidata.org/w/index.php?oldid=2373754716&title=Q109301883#P1733): direct Steam application ID 469600. [Official listing](https://store.steampowered.com/app/469600) confirms AutoAttack Games, standalone full release in 2021; not Complete Edition or campaign DLC.
- [Reus, Q16672675, revision 2449933474](https://www.wikidata.org/w/index.php?oldid=2449933474&title=Q16672675#P1733): direct Steam application ID 222730. [Official listing](https://store.steampowered.com/app/222730) confirms Abbey Games, standalone 2013 release; not Reus 2 or soundtrack.
- [Expeditions: Viking, Q29580179, revision 2573850616](https://www.wikidata.org/w/index.php?oldid=2573850616&title=Q29580179#P1733): direct Steam application ID 445190. [Q37796568](https://www.wikidata.org/wiki/Q37796568) resolves to Q29580179, retained as an identity redirect, not another game. [Official listing](https://store.steampowered.com/app/445190) confirms Logic Artists, standalone 2017 release; not Deluxe, soundtrack or bundle.

All three pinned items inspected in their Identifiers sections, with exact standalone purchase controls on official store pages. [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only; no gameplay inference or copied store content. No region-specific installation promise.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-171.real.json examples/reviewed-mixed-batch-174-2026-12-15.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-171.real.json examples/reviewed-mixed-batch-174-2026-12-15.json /tmp/playmancer-174.json
cmp /tmp/playmancer-174.json examples/catalog.multistore-174.real.json
node --test test/reviewed-mixed-174.test.js
```

Expected 174 profiles / 173 supported-store-linked; 166 Steam, 30 Google Play, 26 itch (222 destinations). All prior 171 games and 128 sources unchanged. No added gameplay facts, ranking or default change. Exact-source V8 importer/screener/validator and candidate test body: 58 assertions passed with a restricted HTTPS fixture adapter, not native URL implementation or full CLI tests. Historical 168→171 byte replay passed. Native Node CLI, integrated build and browser NOT_RUN. Require hosted Verify/Basket and separate exact-head acceptance before binding and promotion.
