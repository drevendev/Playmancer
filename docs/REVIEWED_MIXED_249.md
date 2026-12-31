# Reviewed mixed storefront expansion: 249-profile candidate

Refs #268. Reviewed December 31, 2026 UTC against master `26f7ac512b6bd21e6df89fbe1d0cfd8f44b2d3a5`, exact 246 catalog blob `12d441f6b0635732a50f8c0bbbdde828f397164f`. Three distinct released base games discovered through IncrementalDB. Storefront dates refer to the current Steam release.

| Discovery | Steam base release | Alternate official store |
| --- | --- | --- |
| [Cell to Singularity](https://www.incrementaldb.com/game/cell-to-singularity-evolution-never-ends) | [977400](https://store.steampowered.com/app/977400) · Computer Lunch · 2021-11-03 | [Google Play](https://play.google.com/store/apps/details?id=com.computerlunch.evolution) |
| [Finn Dorset's Institute For Livestock Replication](https://www.incrementaldb.com/game/finn-dorsets-institute-for-livestock-replication) | [3135530](https://store.steampowered.com/app/3135530) · CarlMorganArt · 2024-10-02 | — |
| [IdleOn](https://www.incrementaldb.com/game/idleon-the-idle-mmo) | [1476970](https://store.steampowered.com/app/1476970) · Lavaflame2 · 2025-11-06 | [Google Play](https://play.google.com/store/apps/details?id=com.lavaflame.MMO) |

All three Steam listings showed standalone Play Game offers. Both Android listings showed Install with matching publisher branding. IdleOn's discovery title and Early Access date differ from the current Steam release title and date; use the current official title and keep one record. The discovery Android link for IdleOn leads to a search page; the exact package was separately confirmed directly on Google Play. No claims of universal availability, platform parity or cross-save. No copied descriptions, ratings, art, or inferred gameplay facts.

Candidate only: 249 profiles, 248 storefront-linked, 327 unique destinations (234 Steam, 50 Google Play, 43 itch.io), 206 source receipts. Prior 246 games and 203 receipts preserved. Default remains 246; binding and promotion are separate.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-246.real.json examples/reviewed-mixed-batch-249-2026-12-31.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-246.real.json examples/reviewed-mixed-batch-249-2026-12-31.json /tmp/playmancer-249.json
cmp /tmp/playmancer-249.json examples/catalog.multistore-249.real.json
node --test test/reviewed-mixed-249.test.js
```

Independent structural projection reproduced 241→246 byte-for-byte; the new projection checked canonical IDs, normalized names/aliases, external IDs, unique URLs, preserved history and inventory. Native Node CLI/build/browser NOT_RUN in this wake; require exact-head hosted CI and later independent acceptance. Not live.
