# Reviewed mixed storefront expansion: 159-profile candidate

Refs #268. Reviewed December 12, 2026. Base: `catalog.multistore-158.real.json` (blob `96b01dab0181a77e7f221cb824edf329adb85cd7`, master `70e8006b4fe7d5cbad2d3a181cf006279144f282`).

- [Evil Democracy: 1932, Q122823101, revision 2518521596](https://www.wikidata.org/w/index.php?oldid=2518521596&title=Q122823101#P1733): direct Steam application ID under Identifiers is 1219950. [Official Steam listing](https://store.steampowered.com/app/1219950) identifies the released Hamsters Gaming base game (2020-10-03), offers it separately, and distinguishes the publisher collection bundle. Exclude the bundle as a separate entity. No gameplay or platform claims are inferred.
- Other screened leads are not admitted: TFM: The First Men is still explicitly Early Access; Rising Star 2, Esports Godfather and Gladiator Guild Manager have separate store offers but pinned identity evidence was not established in this transaction. Total War: EMPIRE – Definitive Edition includes the original and DLC; leave edition/acquisition reconciliation separate.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual identifiers, titles and links only. No copied media, descriptions, reviews or inferred gameplay.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-158.real.json examples/reviewed-mixed-batch-159-2026-12-12.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-158.real.json examples/reviewed-mixed-batch-159-2026-12-12.json /tmp/playmancer-159.json
cmp /tmp/playmancer-159.json examples/catalog.multistore-159.real.json
node --test test/reviewed-mixed-159.test.js
```

Expected 159 profiles, 158 supported-store-linked; 151 Steam, 30 Google Play, 25 itch (206 destinations). All prior 158 games and 115 sources unchanged. No added gameplay facts or ranking change. Default remains 158; independent acceptance, exact binding and promotion remain required.

Exact-source V8 validation/importer/screener checks passed (restricted HTTPS fixture adapter; 29 assertions). Native Node CLI, integrated build and browser NOT_RUN in this transaction. Require hosted Verify and later separate acceptance.
