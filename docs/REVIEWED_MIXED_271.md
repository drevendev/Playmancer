# Reviewed mixed storefront expansion: 271-profile candidate

Refs #268. Reviewed January 2, 2027 against master `1864209c4b8d9f804638166bd27462167141020a`, exact 267 catalog blob `c4e0bcf7ca5cefaf3335316460cbcb6d4673b693`.

| Discovery | Official standalone destination | Release evidence |
| --- | --- | --- |
| [A Dark Room](https://www.incrementaldb.com/game/a-dark-room) | [Steam 2460660](https://store.steampowered.com/app/2460660), [Google Play](https://play.google.com/store/apps/details?id=com.yourcompany.adarkroom) | Amir Rajan; Steam July 6, 2023, standalone purchase; Android listing explicitly identifies the official release. Trademark symbol on the listings is not a separate title. |
| [Nodebuster](https://www.incrementaldb.com/game/nodebuster) | [Steam 3107330](https://store.steampowered.com/app/3107330) | Goblobin; August 13, 2024, standalone purchase; bundles not counted. |
| [SPACEPLAN](https://www.incrementaldb.com/game/spaceplan) | [Steam 616110](https://store.steampowered.com/app/616110), [Google Play](https://play.google.com/store/apps/details?id=com.devolver.spaceplan) | Jake Hollands / Devolver Digital; Steam May 3, 2017, standalone purchase; matching Android offer by Devolver. Soundtrack and Deluxe bundle excluded. |
| [Universal Paperclips](https://www.incrementaldb.com/game/universal-paperclips) | [Google Play](https://play.google.com/store/apps/details?id=com.everybodyhouse.paperclipsuniquetest) | Everybody House Games; paid official full mobile version, not a clone. |

IncrementalDB is discovery only. Kittens Game's Steam offer is explicitly Early Access; defer rather than treat it as a full Steam release. Increlution is also Early Access. No copied descriptions, tags, assets, inferred mechanics or universal availability claims.

Candidate: 271 profiles, 270 storefront-linked, 353 destinations (250 Steam, 56 Google Play, 47 itch.io), 228 receipts. All previous 267 records and 224 receipts preserved. Default remains 267; binding and promotion are separate.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-267.real.json examples/reviewed-mixed-batch-271-2027-01-02.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-267.real.json examples/reviewed-mixed-batch-271-2027-01-02.json /tmp/playmancer-271.json
cmp /tmp/playmancer-271.json examples/catalog.multistore-271.real.json
node --test test/reviewed-mixed-271.test.js
```

Independent structural projection reproduced 264→267 byte-for-byte; verified new normalized titles, IDs, canonical links and four negative controls. Native Node/import/build/browser NOT_RUN in this wake; hosted exact-head verification required. Not live.
