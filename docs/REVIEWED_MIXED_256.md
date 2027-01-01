# Reviewed mixed storefront expansion: 256-profile candidate

Refs #268. Reviewed January 1, 2027 against master `ed0481b6812be6dc8432519b55acc3e855e09218`, exact 252 catalog blob `fc33d2f205dd55bce2fcdd61b086d7ad6ed467eb`. Four distinct released games discovered through IncrementalDB.

| Discovery | Official standalone destination | Release evidence |
| --- | --- | --- |
| [Creature Card Idle](https://www.incrementaldb.com/game/creature-card-idle) | [Steam 1188260](https://store.steampowered.com/app/1188260) | Playsaurus / Fordesoft; 2019-12-22; Play Game |
| [Idle Dice](https://www.incrementaldb.com/game/idle-dice) | [Google Play](https://play.google.com/store/apps/details?id=de.lutsgames.idle_dice) | Lutsgames; Install; released listing |
| [Idle Fields](https://www.incrementaldb.com/game/idle-fields) | [Steam 1807570](https://store.steampowered.com/app/1807570) | KotieDev; 2024-02-20; standalone Buy |
| [Wizard And Minion Idle](https://www.incrementaldb.com/game/wizard-and-minion-idle) | [Steam 1011510](https://store.steampowered.com/app/1011510) | Oni Gaming; 2019-02-07; Play Game |

The discovery pages directly linked the matching official offers. Creature Card Idle's demo and expansions and Idle Fields' bundles are not separate admissions. Idle Dice 2 is not this listing. No inferred gameplay data, store descriptions, artwork, ratings, or universal availability claims. Unknown fields remain null.

Candidate only: 256 profiles, 255 storefront-linked, 335 unique destinations (240 Steam, 52 Google Play, 43 itch.io), 213 source receipts. Prior 252 games and 209 receipts preserved. Default remains 252; binding and promotion are separate.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-252.real.json examples/reviewed-mixed-batch-256-2027-01-01.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-252.real.json examples/reviewed-mixed-batch-256-2027-01-01.json /tmp/playmancer-256.json
cmp /tmp/playmancer-256.json examples/catalog.multistore-256.real.json
node --test test/reviewed-mixed-256.test.js
```

Independent structural projection reproduced 249→252 byte-for-byte; the new projection checked canonical IDs, normalized names/aliases, external IDs, unique URLs and counts. Native Node CLI/build/browser NOT_RUN in this wake; require exact-head hosted CI and later independent acceptance. Not live.
