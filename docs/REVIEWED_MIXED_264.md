# Reviewed mixed storefront expansion: 264-profile candidate

Refs #268. Reviewed January 2, 2027 against master `88c907802d2af649099ec15a8617db87d103f858`, exact 260 catalog blob `701546e2fe6c0f5a7a2fca957c710e8077d277ba`.

| Discovery | Official standalone destination | Release evidence |
| --- | --- | --- |
| [Grape Stomper](https://www.incrementaldb.com/game/grape-stomper) | [Steam 4634150](https://store.steampowered.com/app/4634150) | 9ION Games; 2026-12-21; standalone Buy, separate demo |
| [Make Me Happy](https://www.incrementaldb.com/game/make-me-happy) | [itch.io](https://f-leroux.itch.io/make-me-happy) | f-leroux; Released; HTML5 Run game |
| [Potato Please](https://www.incrementaldb.com/game/potato-please) | [Steam 5266240](https://store.steampowered.com/app/5266240) | Golden Horn Studios; 2026-11-03; standalone Buy |
| [Sunchaser](https://www.incrementaldb.com/game/sunchaser) | [itch.io](https://wiredpixels.itch.io/sunchaser) | Wired Pixels; Released; HTML5 Run game |

Each discovery page links to the independently opened official base offer. Desktop Anthill, Farther Stars Idle, Diglings, Bloodforged and Patch Day are not admitted (early access or alpha); CLOGFATHER is deferred (listed future release). Factual identifiers and links only; no copied descriptions, tags, assets, inferred mechanics or universal availability claims.

Candidate: 264 profiles, 263 storefront-linked, 343 destinations (245 Steam, 52 Google Play, 46 itch.io), 221 receipts. All previous 260 records and 217 receipts are preserved. Default remains 260; binding and promotion are separate.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-260.real.json examples/reviewed-mixed-batch-264-2027-01-02.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-260.real.json examples/reviewed-mixed-batch-264-2027-01-02.json /tmp/playmancer-264.json
cmp /tmp/playmancer-264.json examples/catalog.multistore-264.real.json
node --test test/reviewed-mixed-264.test.js
```

Independent structural projection reproduced 256→260 byte-for-byte; new projection checked identity, title/alias, external IDs, URL uniqueness and counts. Native Node/import/build/browser NOT_RUN in this wake; exact-head hosted CI and later independent acceptance required. Not live.
