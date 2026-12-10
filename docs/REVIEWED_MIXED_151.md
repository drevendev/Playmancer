# Reviewed mixed storefront expansion: 151-profile candidate

Refs #268. Reviewed December 10, 2026. Base: `catalog.multistore-150.real.json` (blob `d944761182cf527ed8ae20ff9dc632ee022656e4`, master `0e77f50cf6acc2ee8a312592c37efb5cc12aedd8`).

- [Vagrus: The Riven Realms, Q107010339, revision 2492650526](https://www.wikidata.org/w/index.php?oldid=2492650526&title=Q107010339#P1733): the direct Steam application ID under Identifiers is 909660. The pinned item's English label supports the colon-form alias; the [official Steam listing](https://store.steampowered.com/app/909660) uses the hyphen-form title and offers the standalone base release (October 5, 2021), separately from the prologue/demo, Praetor bundle and DLC. Purchase control observed; not an installation or regional availability test.
- Do not attach the [developer itch.io page](https://lostpilgrims.itch.io/vagrus) as a full-game destination: its downloadable files are explicitly demos. Do not admit those demos as separate base games.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual identifiers, titles and links only. No copied media, descriptions, reviews, inferred gameplay or universal install claims.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-150.real.json examples/reviewed-mixed-batch-151-2026-12-10.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-150.real.json examples/reviewed-mixed-batch-151-2026-12-10.json /tmp/playmancer-151.json
cmp /tmp/playmancer-151.json examples/catalog.multistore-151.real.json
node --test test/reviewed-mixed-151.test.js
```

Expected 151 profiles, 150 supported-store-linked; 143 Steam, 30 Google Play, 25 itch (198 destinations). All prior 150 games and 107 sources unchanged. No added gameplay facts or ranking change. Default remains 150; independent acceptance, exact binding and promotion remain required.

Exact-source V8 validation/importer/screener checks passed (31 assertions, restricted HTTPS adapter); native Node CLI, integrated build and browser NOT_RUN locally. Require hosted Verify and later separate acceptance.
