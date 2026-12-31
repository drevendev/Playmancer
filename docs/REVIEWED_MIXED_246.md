# Reviewed mixed storefront expansion: 246-profile candidate

Refs #268. Reviewed December 31, 2026 UTC against master `068aea00851a03714019b4dc513e0dc83faf08ae`, exact 241 catalog blob `ceb93c7a61778360e45e071e0a9a17e05351be3c`. Five independent released base games discovered through IncrementalDB. Steam dates refer to the current desktop listing, not original web/mobile release dates.

| Discovery | Steam base release | Alternate official store |
| --- | --- | --- |
| [AdVenture Capitalist](https://www.incrementaldb.com/game/adventure-capitalist) | [346900](https://store.steampowered.com/app/346900) · Hyper Hippo Entertainment · 2015-03-30 | [Google Play](https://play.google.com/store/apps/details?id=com.kongregate.mobile.adventurecapitalist.google) |
| [Idle Wizard](https://www.incrementaldb.com/game/idle-wizard) | [992070](https://store.steampowered.com/app/992070) · TwoWizards · 2019-01-25 | [itch.io](https://twowizards.itch.io/idlewizard) |
| [Mr.Mine](https://www.incrementaldb.com/game/mr-mine) | [1397920](https://store.steampowered.com/app/1397920) · Playsaurus · 2020-09-30 | [Google Play](https://play.google.com/store/apps/details?id=com.playsaurus.mrmine) |
| [Time Clickers](https://www.incrementaldb.com/game/time-clickers) | [385770](https://store.steampowered.com/app/385770) · Proton Studio Inc · 2015-07-23 | — |
| [Time Warpers](https://www.incrementaldb.com/game/time-warpers) | [676500](https://store.steampowered.com/app/676500) · Proton Studio Inc · 2020-01-16 | — |

Steam showed standalone Play Game offers for four and a Buy offer for Time Warpers. Time Warpers is a separate sequel, not DLC or an alias of Time Clickers. The Mr.Mine Steam remaster and mobile release share the Playsaurus title; use the exact Steam spelling. AdVenture Capitalist's independently opened Google Play listing identifies Hyper Hippo and shows Install; the discovery site's short-link redirect could not be resolved. Idle Wizard's released developer itch page links the same Steam app, with some features exclusive to Steam; no parity or cross-save claim. No DLC, bundles, demos, copied descriptions, ratings, art, or inferred gameplay facts. Cell to Singularity and Idle Champions discovery pages were not retrievable and are not admitted.

Candidate only: 246 profiles, 245 with supported stores, 322 unique destinations (231 Steam, 48 Google Play, 43 itch.io), 203 source receipts. Prior 241 games and 198 receipts preserved. Default remains 241. Ranking and historical evidence bindings unchanged.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-241.real.json examples/reviewed-mixed-batch-246-2026-12-31.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-241.real.json examples/reviewed-mixed-batch-246-2026-12-31.json /tmp/playmancer-246.json
cmp /tmp/playmancer-246.json examples/catalog.multistore-246.real.json
node --test test/reviewed-mixed-246.test.js
```

Independent structural projection reproduced the previous 235→241 catalog byte-for-byte; the new projection checked canonical IDs, normalized names/aliases, external IDs, unique URLs and counts. Native Node CLI/build/browser NOT_RUN in this wake; exact-head hosted CI and later independent acceptance are required. Binding and default promotion remain separate.
