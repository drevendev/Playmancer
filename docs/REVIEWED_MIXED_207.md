# Reviewed mixed storefront expansion: 207-profile candidate

Refs #268. Reviewed December 26, 2026 UTC. Base: catalog.multistore-206.real.json (blob 498c8031309401a13579dfcec6a84fa922459db9, master 6de8ed4645799321a68deb2f28e92a0c3f442ecd).

- [Pyre, Q23947160 revision 2575494334](https://www.wikidata.org/w/index.php?oldid=2575494334&title=Q23947160#P1733): direct Steam identifier 462770. [Steam](https://store.steampowered.com/app/462770) lists a standalone acquisition for the 2017 base game, separate from the soundtrack bundle. [Developer itch.io](https://supergiant-games.itch.io/pyre) lists the full released downloadable game with direct purchase. [Developer FAQ](https://www.supergiantgames.com/blog/pyre-faq/) corroborates the release. Exclude soundtrack and bundles; two destinations for one game.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identities; factual titles, identifiers and links only. No store media, descriptions, gameplay observations or universal availability claims. Shared developer does not imply recommendation fit.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-206.real.json examples/reviewed-mixed-batch-207-2026-12-26.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-206.real.json examples/reviewed-mixed-batch-207-2026-12-26.json /tmp/playmancer-207.json
cmp /tmp/playmancer-207.json examples/catalog.multistore-207.real.json
node --test test/reviewed-mixed-207.test.js
```

Expected 207 distinct profiles / 206 supported-store-linked; 199 Steam, 38 Google Play, 34 itch (271 unique destinations). All prior 206 games and 163 sources unchanged; new gameplay remains unknown. Default stays 206.

Isolated exact-source V8 replay using a restricted HTTPS adapter passed 33 checks including historical 204-to-206 byte equality, receipt screening, unchanged prefix, duplicate and bundle rejection. Native Node CLI, integrated build and browser NOT_RUN locally. Require hosted checks and separate exact-head acceptance before binding/promotion.
