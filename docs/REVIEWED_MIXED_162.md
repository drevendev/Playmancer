# Reviewed mixed storefront expansion: 162-profile candidate

Refs #268. Reviewed December 13, 2026 UTC. Base: `catalog.multistore-161.real.json` (blob `c06be5b6070b63810a844a8d2bff2f7a298d0ad3`, master `722c64aefff841177d1f84e636dcd89712735211`).

- [Swords and Sandals Immortals, Q122379202, revision 2576816965](https://www.wikidata.org/w/index.php?oldid=2576816965&title=Q122379202#P1733): direct Steam application ID 1707650. [Official Steam listing](https://store.steampowered.com/app/1707650) identifies the released standalone Whiskeybarrel Studios title (2023-03-09) with its own purchase option, separate from the Excelsior Collection bundle and soundtrack. No other storefront or gameplay field admitted.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual identifiers, titles and links only. No copied media, descriptions, reviews or inferred gameplay.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-161.real.json examples/reviewed-mixed-batch-162-2026-12-13.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-161.real.json examples/reviewed-mixed-batch-162-2026-12-13.json /tmp/playmancer-162.json
cmp /tmp/playmancer-162.json examples/catalog.multistore-162.real.json
node --test test/reviewed-mixed-162.test.js
```

Expected 162 profiles, 161 supported-store-linked; 154 Steam, 30 Google Play, 26 itch (210 destinations). All prior 161 games and 118 sources unchanged. No added gameplay facts or ranking change. Default remains 161; independent acceptance, exact binding and promotion remain required.

Exact-source V8 validation/importer/screener checks passed (28 assertions with restricted HTTPS fixture adapter). Native Node CLI, integrated build and browser NOT_RUN in this transaction. Require hosted Verify and later separate acceptance.
