# Reviewed mixed storefront expansion: 150-profile candidate

Refs #268. Reviewed December 10, 2026. Base: `catalog.multistore-148.real.json` (blob `8083642986017c22c0c65b60f3a3a565896caa9f`, master `cf5a9f97f069ff0782cd2ff544516fbf4928bd9c`).

- [Paladins, Q27870279, revision 2562695105](https://www.wikidata.org/w/index.php?oldid=2562695105&title=Q27870279#P1733): direct Steam application ID 444090 under Identifiers. [Official Steam listing](https://store.steampowered.com/app/444090) has the standalone free-to-play base game; exclude the public test, editions and cosmetic packs. Listing acquisition control observed, not a server-availability or installation test.
- [Old World, Q94278229, revision 2564758771](https://www.wikidata.org/w/index.php?oldid=2564758771&title=Q94278229#P1733): direct Steam application ID 597180 under Identifiers. [Official Steam listing](https://store.steampowered.com/app/597180) and [developer site](https://mohawkgames.com/oldworld/) identify the Mohawk Games base release; separate standalone purchase observed. Exclude demo, Deluxe/Complete bundles and DLC.

Both pinned historical identifiers read via Permanent link. [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual identifiers and links only; no copied media, descriptions, reviews, inferred gameplay or universal install claims.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-148.real.json examples/reviewed-mixed-batch-150-2026-12-10.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-148.real.json examples/reviewed-mixed-batch-150-2026-12-10.json /tmp/playmancer-150.json
cmp /tmp/playmancer-150.json examples/catalog.multistore-150.real.json
node --test test/reviewed-mixed-150.test.js
```

Expected 150 profiles, 149 supported-store-linked; 142 Steam, 30 Google Play, 25 itch (197 destinations). All prior 148 games and 105 sources unchanged. No added gameplay facts or ranking change. Default remains 148; independent acceptance, exact binding and promotion remain required.

Exact-source V8 validation/importer/screener checks passed (33 assertions, restricted HTTPS adapter); native Node CLI, integrated build and browser NOT_RUN locally. Require hosted Verify and later separate acceptance.
