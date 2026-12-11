# Reviewed mixed storefront expansion: 152-profile candidate

Refs #268. Reviewed December 11, 2026. Base: `catalog.multistore-151.real.json` (blob `6b022b47da5410297eb45a582aec26150861dfec`, master `435723b3d7ad0015666398474936179052a7b4bf`).

- [Imperator: Rome, Q53776357, revision 2528845068](https://www.wikidata.org/w/index.php?oldid=2528845068&title=Q53776357#P1733): direct Steam application ID under Identifiers is 859580. [Q130721024](https://www.wikidata.org/wiki/Q130721024) redirects to the same canonical item; reserve both identities in a single row. The [official Steam listing](https://store.steampowered.com/app/859580) offers the standalone base game (April 25, 2019), separately from the Centurion bundle, DLC and soundtrack. Purchase control observed; not an installation or regional availability test.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual identifiers, titles and links only. No copied media, descriptions, reviews, inferred gameplay or universal install claims.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-151.real.json examples/reviewed-mixed-batch-152-2026-12-11.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-151.real.json examples/reviewed-mixed-batch-152-2026-12-11.json /tmp/playmancer-152.json
cmp /tmp/playmancer-152.json examples/catalog.multistore-152.real.json
node --test test/reviewed-mixed-152.test.js
```

Expected 152 profiles, 151 supported-store-linked; 144 Steam, 30 Google Play, 25 itch (199 destinations). All prior 151 games and 108 sources unchanged. No added gameplay facts or ranking change. Default remains 151; independent acceptance, exact binding and promotion remain required.

Exact-source V8 validation/importer/screener checks passed (28 assertions, restricted HTTPS adapter); native Node CLI, integrated build and browser NOT_RUN locally. Require hosted Verify and later separate acceptance.
