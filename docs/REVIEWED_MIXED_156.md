# Reviewed mixed storefront expansion: 156-profile candidate

Refs #268. Reviewed December 11, 2026. Base: `catalog.multistore-155.real.json` (blob `e029ad8afae5324b3b2da6058ad22677e9b684f4`, master `cd70b9a5a46a616f1631a8e444fa13de41737e27`).

- [Dead in Vinland, Q57341332, revision 2525936872](https://www.wikidata.org/w/index.php?oldid=2525936872&title=Q57341332#P1733): direct Steam application ID under Identifiers is 573120. [Official Steam listing](https://store.steampowered.com/app/573120) shows the released base game (April 12, 2018) with its own purchase control. Exclude the demo, True Viking Edition bundle and DLC as separate entries. The historical itch.io reference was not independently accessible; no itch link admitted. No installation or universal availability claim.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual identifiers, titles and links only. No copied media, descriptions, reviews or inferred gameplay.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-155.real.json examples/reviewed-mixed-batch-156-2026-12-11.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-155.real.json examples/reviewed-mixed-batch-156-2026-12-11.json /tmp/playmancer-156.json
cmp /tmp/playmancer-156.json examples/catalog.multistore-156.real.json
node --test test/reviewed-mixed-156.test.js
```

Expected 156 profiles, 155 supported-store-linked; 148 Steam, 30 Google Play, 25 itch (203 destinations). All prior 155 games and 112 sources unchanged. No added gameplay facts or ranking change. Default remains 155; independent acceptance, exact binding and promotion remain required.

Exact-source V8 validation/importer/screener checks passed (28 assertions, restricted HTTPS adapter); native Node CLI, integrated build and browser NOT_RUN in this transaction. Require hosted Verify and later separate acceptance.
