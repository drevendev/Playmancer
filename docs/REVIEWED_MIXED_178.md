# Reviewed mixed storefront expansion: 178-profile candidate

Refs #268. Reviewed December 16, 2026 UTC. Base: `catalog.multistore-177.real.json` (blob `7663a01cf4036019c75b6fa607a5d490f6488e6b`, master `8183eabdeb550031fc2c08d3dbf6ac19487e85ab`).

- [Choice of Life: Middle Ages, Q111127243, revision 2518489634](https://www.wikidata.org/w/index.php?oldid=2518489634&title=Q111127243#P1733): direct Steam application ID 1337890 in Identifiers. [Official listing](https://store.steampowered.com/app/1337890) identifies Blazing Planet Studio's November 6, 2020 standalone base release and separate purchase, not the sequel, soundtrack or bundle. Steam only; alternate itch availability was not verified.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual title, identifiers and links only. No gameplay inference, copied store content or regional installation claim.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-177.real.json examples/reviewed-mixed-batch-178-2026-12-16.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-177.real.json examples/reviewed-mixed-batch-178-2026-12-16.json /tmp/playmancer-178.json
cmp /tmp/playmancer-178.json examples/catalog.multistore-178.real.json
node --test test/reviewed-mixed-178.test.js
```

Expected 178 profiles / 177 supported-store-linked; 170 Steam, 30 Google Play, 26 itch (226 destinations). All prior 177 games and 134 sources unchanged. Exact-source V8 importer/screener/validator structural checks passed with a restricted HTTPS fixture adapter; native Node CLI, integrated build and browser NOT_RUN. Require hosted Verify/Basket and separate exact-head acceptance before binding/promotion. No ranking or default change.
