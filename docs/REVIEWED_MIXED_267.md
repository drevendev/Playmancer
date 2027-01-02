# Reviewed mixed storefront expansion: 267-profile candidate

Refs #268. Reviewed January 2, 2027 against master `a2e2d3dd3cebade208eb7603911ab9638c955469`, exact 264 catalog blob `78a01c2a511c64814d0cd1f1ba3b589ae26c0f6c`.

| Discovery | Official standalone destination | Release evidence |
| --- | --- | --- |
| [Dig n Fight](https://www.incrementaldb.com/game/dig-n-fight) | [Steam 4486230](https://store.steampowered.com/app/4486230), [Google Play](https://play.google.com/store/apps/details?id=com.muurou.games.dig) | Muurou Tech; Steam released 2026-12-30; Android public release and Buy. [Developer itch page](https://muurou.itch.io/dig-n-fight) links both full releases and explicitly labels the itch build a demo; exclude that destination. |
| [Goblin Must Clean](https://www.incrementaldb.com/game/goblin-must-clean) | [Steam 5524610](https://store.steampowered.com/app/5524610) | Editmode; 2026-12-06; standalone Buy, separate demo. |
| [Moonlit Falls](https://www.incrementaldb.com/game/moonlit-falls) | [itch.io](https://cgreyice.itch.io/moonlit-falls) | Icicle; Released, HTML5 Run game and Windows download; creator release log. |

IncrementalDB is discovery only. Idle Exile, Still Hungry, Firing Squad (early access), Arcavox and TOWERDOSE (prototype) are not admitted. No copied descriptions, tags, assets, inferred mechanics or universal availability claims.

Candidate: 267 profiles, 266 storefront-linked, 347 destinations (247 Steam, 53 Google Play, 47 itch.io), 224 receipts. All previous 264 records and 221 receipts preserved. Default remains 264; binding and promotion are separate.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-264.real.json examples/reviewed-mixed-batch-267-2027-01-02.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-264.real.json examples/reviewed-mixed-batch-267-2027-01-02.json /tmp/playmancer-267.json
cmp /tmp/playmancer-267.json examples/catalog.multistore-267.real.json
node --test test/reviewed-mixed-267.test.js
```

Independent structural projection reproduced 260→264 byte-for-byte, checked new identity/title/external-ID/link uniqueness and four negative controls. Native Node/import/build/browser NOT_RUN (local Git DNS unavailable; hosted exact-head verification required). Not live.
