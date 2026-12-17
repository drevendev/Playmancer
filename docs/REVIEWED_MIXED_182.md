# Reviewed mixed storefront expansion: 182-profile candidate

Refs #268. Reviewed December 17, 2026 UTC. Base: `catalog.multistore-181.real.json` (blob `ea88d0a925c2aabf818d4221b324eadb61b3ca4b`, master `2b1817bb608cedd6a55609835a456ab03b90fa8e`).

- [Shattered Pixel Dungeon, Q56162146, revision 2555325758](https://www.wikidata.org/w/index.php?oldid=2555325758&title=Q56162146#P1733): direct Steam application ID 1769170 in Identifiers; direct Google Play package com.shatteredpixel.shatteredpixeldungeon. [Official Steam base listing](https://store.steampowered.com/app/1769170) offers standalone acquisition, separate from its soundtrack bundle. [Google Play](https://play.google.com/store/apps/details?id=com.shatteredpixel.shatteredpixeldungeon) identifies the same developer and game. [Developer itch.io listing](https://shattered-pixel.itch.io/shattered-pixel-dungeon) is released and offers both free and paid versions of the game; it explicitly distinguishes this fork from the original Pixel Dungeon. Use the publisher-qualified itch identity. Do not count the original, other forks, soundtrack, bundle or cosmetic extras as this game.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only. No copied descriptions, artwork, ratings, unsupported gameplay features or claim of universal installation availability.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-181.real.json examples/reviewed-mixed-batch-182-2026-12-17.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-181.real.json examples/reviewed-mixed-batch-182-2026-12-17.json /tmp/playmancer-182.json
cmp /tmp/playmancer-182.json examples/catalog.multistore-182.real.json
node --test test/reviewed-mixed-182.test.js
```

Expected 182 profiles / 181 supported-store-linked; 174 Steam, 34 Google Play, 27 itch (235 destinations). All prior 181 games and 138 sources unchanged. Exact-source V8 importer/screener/validator structural checks passed (31 assertions) with a restricted HTTPS fixture adapter; native Node CLI, integrated build and browser NOT_RUN in this wake. Require hosted Verify/Basket and separate exact-head acceptance before binding/promotion. No ranking or default change.
