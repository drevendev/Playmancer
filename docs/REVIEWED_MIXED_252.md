# Reviewed mixed storefront expansion: 252-profile candidate

Refs #268. Reviewed January 1, 2027 against master `8d2c8770d2c0c28407da836b3eb964bc7ef5f42c`, exact 249 catalog blob `590e093d82487637a4289a9d965c7a71c957e8a4`. Three distinct released base games discovered through IncrementalDB.

| Discovery | Steam base release | Alternate official store |
| --- | --- | --- |
| [Idle Bouncer](https://www.incrementaldb.com/game/idle-bouncer) | [697610](https://store.steampowered.com/app/697610) · Upturn Games · 2017-09-27 | — |
| [Idle Skilling](https://www.incrementaldb.com/game/idle-skilling) | [1048370](https://store.steampowered.com/app/1048370) · Lavaflame2 · 2022-09-15 | — |
| [Idle Superpowers](https://www.incrementaldb.com/game/idle-superpowers) | [1831980](https://store.steampowered.com/app/1831980) · Lutsgames · 2022-01-05 | [Google Play](https://play.google.com/store/apps/details?id=com.lutsgames.IdleSuperpowers) |

Each Steam destination was opened from the corresponding discovery page and showed a standalone Play Game or Buy offer. The Android destination showed Install and matching Lutsgames branding. No claim of universal availability or feature parity. Idle Research remains deferred as Early Access; no unsupported destinations or copied store content. Unknown gameplay fields remain null.

Candidate only: 252 profiles, 251 storefront-linked, 331 unique destinations (237 Steam, 51 Google Play, 43 itch.io), 209 source receipts. Prior 249 games and 206 receipts preserved. Default remains 249; binding and promotion are separate.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-249.real.json examples/reviewed-mixed-batch-252-2027-01-01.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-249.real.json examples/reviewed-mixed-batch-252-2027-01-01.json /tmp/playmancer-252.json
cmp /tmp/playmancer-252.json examples/catalog.multistore-252.real.json
node --test test/reviewed-mixed-252.test.js
```

Independent structural projection reproduced 246→249 byte-for-byte; the new projection checked canonical IDs, normalized names/aliases, external IDs, unique URLs and counts. Native Node CLI/build/browser NOT_RUN in this wake; require exact-head hosted CI and later independent acceptance. Not live.
