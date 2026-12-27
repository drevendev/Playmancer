# Reviewed mixed storefront expansion: 209-profile candidate

Refs #268. Reviewed December 27, 2026 UTC. Base: catalog.multistore-208.real.json (blob 5d949d1440e8429e85ab8cd45dc38e5b2a3a329e, master 5a12213840b4887d0e8900e11e86b5f46834ad3b).

- [Knights of Honor II: Sovereign, Q122383997 revision 2570004333](https://www.wikidata.org/w/index.php?oldid=2570004333&title=Q122383997#P1733): direct Steam identifier 736820, English label and alias Knights of Honor 2: Sovereign. [Steam](https://store.steampowered.com/app/736820) shows the standalone December 6, 2022 release and its own purchase option, separately from the soundtrack and bundles. The original Knights of Honor is a distinct game (Q258530 / Steam 25830).

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identities; factual titles, identifiers and links only. No imported store media, descriptions, gameplay observations or universal availability claims.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-208.real.json examples/reviewed-mixed-batch-209-2026-12-27.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-208.real.json examples/reviewed-mixed-batch-209-2026-12-27.json /tmp/playmancer-209.json
cmp /tmp/playmancer-209.json examples/catalog.multistore-209.real.json
node --test test/reviewed-mixed-209.test.js
```

Expected 209 distinct profiles / 208 supported-store-linked; 201 Steam, 38 Google Play, 34 itch (273 unique destinations). All prior 208 games and 165 sources unchanged. Gameplay evidence remains unknown. Default stays 208.

Independent JavaScript projection of the exact importer output shape reproduced the previous 207-to-208 snapshot byte-for-byte; the new candidate passed prefix, collision and count checks. Native Node importer/screener, integrated build and browser NOT_RUN in this wake; require hosted CI and separate exact-head acceptance before binding or promotion.
