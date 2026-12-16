# Reviewed mixed storefront expansion: 177-profile candidate

Refs #268. Reviewed December 16, 2026 UTC. Base: `catalog.multistore-175.real.json` (blob `3c53c995cc018b11303b1834f521d493b28833c1`, master `3a3a85df3fa50fbfc6d23bd8f9c8080e080c2320`).

- [Yes, Your Grace, Q100389254, revision 2385584797](https://www.wikidata.org/w/index.php?oldid=2385584797&title=Q100389254#P1733): direct Steam application ID 1115690 in Identifiers. [Official listing](https://store.steampowered.com/app/1115690) identifies Brave At Night's March 6, 2020 standalone base release and separate purchase, not the sequel, soundtrack or bundle.
- [Dice Legacy, Q108301581, revision 2492580562](https://www.wikidata.org/w/index.php?oldid=2492580562&title=Q108301581#P1733): direct Steam application ID 1229460 in Identifiers. [Official listing](https://store.steampowered.com/app/1229460) confirms DESTINYbit's September 9, 2021 standalone base release and separate purchase, not the Corrupted Fates DLC or bundled editions.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual title, identifiers and links only. No gameplay inference, copied store content or regional installation claim.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-175.real.json examples/reviewed-mixed-batch-177-2026-12-16.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-175.real.json examples/reviewed-mixed-batch-177-2026-12-16.json /tmp/playmancer-177.json
cmp /tmp/playmancer-177.json examples/catalog.multistore-177.real.json
node --test test/reviewed-mixed-177.test.js
```

Expected 177 profiles / 176 supported-store-linked; 169 Steam, 30 Google Play, 26 itch (225 destinations). All prior 175 games and 132 sources unchanged. No added gameplay facts, ranking or default change. Exact-source V8 importer/screener/validator: 28 structural checks passed with a restricted HTTPS fixture adapter, not native URL implementation or full CLI tests. Native Node CLI, integrated build and browser NOT_RUN. Require hosted Verify/Basket and separate exact-head acceptance before binding and promotion.
