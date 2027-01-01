# Reviewed mixed storefront expansion: 260-profile candidate

Refs #268. Reviewed January 1, 2027 against master `ec03135707951ca3672266bbf30c6d8191cee348`, exact 256 catalog blob `d04a372f7324ee20e52f6a79c3f52830b428dbe4`.

| Discovery | Official standalone destination | Release evidence |
| --- | --- | --- |
| [Idle Breakout](https://www.incrementaldb.com/game/idle-breakout) | [itch.io](https://kodiqi.itch.io/idle-breakout) | Kodiqi; Released; downloadable Windows/HTML5 build |
| [Idlemon](https://www.incrementaldb.com/game/idlemon) | [Steam 4122700](https://store.steampowered.com/app/4122700) | Jakub.T / 4ydam; 2026-03-16; standalone Buy |
| [Pibcremental](https://www.incrementaldb.com/game/pibcremental) | [Steam 4573090](https://store.steampowered.com/app/4573090) | Arcane Cabinet; 2026-09-14; standalone Buy |
| [Yollen](https://www.incrementaldb.com/game/yollen) | [Steam 3721490](https://store.steampowered.com/app/3721490) | axilirate; 2025-08-18; standalone Buy |

Each discovery page links to the independently opened official base offer. Idle Breakout's Android link was not independently accessible and is omitted. Idle Research remains Early Access; Idle Spiral is already present. Demos, bundles and supporter packs are excluded. Factual identifiers and links only; no copied store content, inferred mechanics or universal availability claims.

Candidate: 260 profiles, 259 storefront-linked, 339 destinations (243 Steam, 52 Google Play, 44 itch.io), 217 receipts. All previous 256 records and 213 receipts are preserved. Default remains 256; binding and promotion are separate.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-256.real.json examples/reviewed-mixed-batch-260-2027-01-01.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-256.real.json examples/reviewed-mixed-batch-260-2027-01-01.json /tmp/playmancer-260.json
cmp /tmp/playmancer-260.json examples/catalog.multistore-260.real.json
node --test test/reviewed-mixed-260.test.js
```

Independent structural projection reproduced 252→256 byte-for-byte; new projection checked identity, title/alias, external IDs, URL uniqueness and counts. Native Node/import/build/browser NOT_RUN in this wake: local Git DNS failure. Exact-head hosted CI and later independent acceptance required. Not live.
