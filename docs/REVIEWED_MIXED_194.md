# Reviewed mixed storefront expansion: 194-profile candidate

Refs #268. Reviewed December 21, 2026 UTC. Base: `catalog.multistore-192.real.json` (blob `c7063d2fbc87c949d30cd68a351e8d6eef970da8`, master `29da47504b378762c2f4af2ad0741a899f046fba`).

- [Cozy Grove: Camp Spirit, Q142316257, revision 2577120697](https://www.wikidata.org/w/index.php?oldid=2577120697&title=Q142316257#P1733): direct Steam application ID 2021960. [Official Steam listing](https://store.steampowered.com/app/2021960) confirms the released standalone game and separate purchase option. Distinct from the original Cozy Grove.
- [Spirit Crossing, Q133425215, revision 2570643542](https://www.wikidata.org/w/index.php?oldid=2570643542&title=Q133425215#P1733): direct Steam application ID 2321960. [Official Steam listing](https://store.steampowered.com/app/2321960) confirms the released standalone game and separate purchase option. No edition, bundle or demo counted.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only. Steam only; no mobile availability, gameplay, copied media or descriptions inferred.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-192.real.json examples/reviewed-mixed-batch-194-2026-12-21.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-192.real.json examples/reviewed-mixed-batch-194-2026-12-21.json /tmp/playmancer-194.json
cmp /tmp/playmancer-194.json examples/catalog.multistore-194.real.json
node --test test/reviewed-mixed-194.test.js
```

Expected 194 distinct profiles / 193 supported-store-linked; 186 Steam, 36 Google Play, 28 itch (250 unique destinations). All prior 192 games and 149 sources unchanged; new gameplay remains unknown. Default remains 192.

Exact-source V8 structural replay with restricted canonical HTTPS fixture adapter: 29 checks passed, including byte-identical historical 191-to-192 output and duplicate/bundle rejection. Native Node CLI, integrated build and browser NOT_RUN in this transaction; require hosted Verify/Basket and separate exact-head acceptance before binding/promotion. No ranking changes.
