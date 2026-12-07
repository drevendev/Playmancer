# Reviewed mixed storefront expansion: 137-profile candidate

Refs #268. Reviewed December 7, 2026. Base: `catalog.multistore-135.real.json` (blob `a73b53da977ff17ab08beca78d1ab02a8f6387dc`, master `22681e28f5b4b55056ab7012f5da6a8378d499d8`).

- [Frog Detective 1: The Haunted Island, Q66759545, revision 2551173321](https://www.wikidata.org/w/index.php?title=Q66759545&oldid=2551173321): direct Steam ID 963000; the [standalone Steam offer](https://store.steampowered.com/app/963000) establishes the 2018 release and current store title. The [developer itch.io listing](https://fisho.itch.io/haunted-island) supplies the alternate title, links the same Steam app, and offers the complete downloadable game and Steam key. Its status field says In development; the independent released Steam offer and complete developer downloads support identity, not a claim about ongoing maintenance.
- [Frog Detective 2: The Case of the Invisible Wizard, Q85762191, revision 2551173452](https://www.wikidata.org/w/index.php?title=Q85762191&oldid=2551173452): direct Steam ID 1047220, distinct 2019 [standalone Steam offer](https://store.steampowered.com/app/1047220) and [released developer itch.io listing](https://fisho.itch.io/frog-detective-2), whose Steam link resolves to the same app. The pinned item supplies the short alias. Both games are separate base releases; no soundtrack or trilogy bundle counted.

Only factual identifiers and links, [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured data; no copied descriptions, artwork, reviews or inferred gameplay. No regional install claim.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-135.real.json examples/reviewed-mixed-batch-137-2026-12-07.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-135.real.json examples/reviewed-mixed-batch-137-2026-12-07.json /tmp/playmancer-137.json
cmp /tmp/playmancer-137.json examples/catalog.multistore-137.real.json
node --test test/reviewed-mixed-137.test.js
```

Expected 137 distinct profiles, 136 supported-store-linked; 129 Steam, 27 Google Play and 22 itch.io links (178 destinations with overlap). All 135 prior games and 92 sources unchanged. No added gameplay facts or ranking change. Default remains 135 at staging; exact observation/release binding and per-game receipts, cumulative title/URL browser checks and historical replay, and separate promotion remain required.

Exact source-function importer and screener passed in isolated V8 with a restricted HTTPS adapter: repeatability, prior records, aliases, both ready rows and duplicate rejection. Native Node/build/browser acceptance is not claimed by this diagnostic.
