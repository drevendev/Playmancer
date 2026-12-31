# Reviewed mixed storefront expansion: 241-profile candidate

Refs #268. Reviewed December 31, 2026 UTC against master `718b5298f85220cfcddabadbcb9d833dc2abbd3b`, exact 235 catalog blob `47c66e61d5e797d84082be34b83d7b4a178bcdd8`. Six IncrementalDB discovery pages link standalone released Steam games; five link matching Google Play editions with matching developer/publisher and visible install action. Steam dates are full release dates, not original web/mobile dates.

| Discovery | Steam base release | Google Play |
| --- | --- | --- |
| [Clicker Heroes](https://www.incrementaldb.com/game/clicker-heroes) | [363970](https://store.steampowered.com/app/363970) · Playsaurus · 2015-05-13 | [air.com.r2gamesusa.clickerheroes](https://play.google.com/store/apps/details?id=air.com.r2gamesusa.clickerheroes) |
| [Farmer Against Potatoes Idle](https://www.incrementaldb.com/game/farmer-against-potatoes-idle) | [1535560](https://store.steampowered.com/app/1535560) · Oni Gaming · 2024-09-05 | [com.oninou.FAPI](https://play.google.com/store/apps/details?id=com.oninou.FAPI) |
| [Idle Slayer](https://www.incrementaldb.com/game/idle-slayer) | [1353300](https://store.steampowered.com/app/1353300) · Pablo Leban · 2020-12-21 | [com.pabloleban.IdleSlayer](https://play.google.com/store/apps/details?id=com.pabloleban.IdleSlayer) |
| [Idle Spiral](https://www.incrementaldb.com/game/idle-spiral) | [1827980](https://store.steampowered.com/app/1827980) · Idle System, Inc.; Yayu; Sumito.O · 2022-04-30 | [com.idlesystem.IdleSpiral](https://play.google.com/store/apps/details?id=com.idlesystem.IdleSpiral) |
| [Incremental Epic Hero 2](https://www.incrementaldb.com/game/incremental-epic-hero-2) | [1690710](https://store.steampowered.com/app/1690710) · Hapiwaku / Idle System, Inc. · 2025-01-02 | — |
| [Revolution Idle](https://www.incrementaldb.com/game/revolution-idle) | [2763740](https://store.steampowered.com/app/2763740) · Oni Gaming / Nu Games · 2025-05-01 | [com.oninou.revolution](https://play.google.com/store/apps/details?id=com.oninou.revolution) |

All six Steam listings showed a standalone Play Game offer. The five Android listings were opened independently; package capitalization is preserved. No device, region, cross-save, platform parity or gameplay claims are made. Idle Research is deferred: its Steam listing still explicitly identifies Early Access. The Perfect Tower II discovery page could not be retrieved in this review. No itch.io variants, bundles or DLC are admitted. The discovery site is not the release authority.

Expected staged inventory: 241 profiles, 240 with supported stores, 314 unique destinations (226 Steam, 46 Google Play, 42 itch.io); 198 source receipts. Prior 235 games and 192 receipts remain byte-equivalent as structured records. Unknown gameplay fields remain null. Default release, ranking and evidence binding remain unchanged.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-235.real.json examples/reviewed-mixed-batch-241-2026-12-31.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-235.real.json examples/reviewed-mixed-batch-241-2026-12-31.json /tmp/playmancer-241.json
cmp /tmp/playmancer-241.json examples/catalog.multistore-241.real.json
node --test test/reviewed-mixed-241.test.js
```

The proposed snapshot was constructed by structural projection of the existing importer and checked for title, canonical identity, external-ID and URL collisions, prior record preservation, and exact counts. Native Node CLI, browser and build were not executed locally. CI must demonstrate exact byte reproduction and validation before independent acceptance. Binding, default promotion and served-revision verification remain separate.
