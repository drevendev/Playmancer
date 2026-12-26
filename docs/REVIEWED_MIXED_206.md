# Reviewed mixed storefront expansion: 206-profile candidate

Refs #268. Reviewed December 26, 2026 UTC. Base: catalog.multistore-204.real.json (blob 31ec400b9afb940debfe0523484fe059223e2f3d, master 892befc5b1a07ffcd39eacbfd9f602f461fecc23).

- [Bastion, Q810662 revision 2480654478](https://www.wikidata.org/w/index.php?oldid=2480654478&title=Q810662#P1733): direct Steam identifier 107100. [Steam](https://store.steampowered.com/app/107100) has a standalone purchase action for the 2011 base game; [developer itch.io](https://supergiant-games.itch.io/bastion) marks the full downloadable game released and offers direct purchase. Exclude the demo, soundtrack and bundles.
- [Transistor, Q13417084 revision 2469111242](https://www.wikidata.org/w/index.php?oldid=2469111242&title=Q13417084#P1733): direct Steam identifier 237930. [Steam](https://store.steampowered.com/app/237930) offers the standalone 2014 base game; [developer itch.io](https://supergiant-games.itch.io/transistor) marks the full downloadable game released and offers direct purchase. Exclude soundtrack and bundles.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identities; factual titles, identifiers and links only. No store media, descriptions, gameplay observations or universal availability claims. Two distinct games, not four; no recommendation score or new relation inferred from the common developer.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-204.real.json examples/reviewed-mixed-batch-206-2026-12-26.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-204.real.json examples/reviewed-mixed-batch-206-2026-12-26.json /tmp/playmancer-206.json
cmp /tmp/playmancer-206.json examples/catalog.multistore-206.real.json
node --test test/reviewed-mixed-206.test.js
```

Expected 206 distinct profiles / 205 supported-store-linked; 198 Steam, 38 Google Play, 33 itch (269 unique destinations). All prior 204 games and 161 sources unchanged; new gameplay remains unknown. Default stays 204.

Isolated exact-source V8 replay using a restricted HTTPS adapter passed 45 structural checks, including historical 203-to-204 byte equality, strict validation, receipt screening, unchanged prefix, duplicate and bundle rejection. Native Node CLI, integrated build and browser NOT_RUN locally. Require hosted checks and separate exact-head acceptance before binding/promotion.
