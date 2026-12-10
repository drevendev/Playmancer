# Reviewed mixed storefront expansion: 148-profile candidate

Refs #268. Reviewed December 10, 2026. Base: `catalog.multistore-146.real.json` (blob `c6389c3ff1c93139a1a4e4ec7d891f3b3ef81a5d`, master `b7efe3ca210f8009c82f76fad42dd2d3918b4d91`).

- [Lakeburg Legacies, Q120914665, revision 2519008628](https://www.wikidata.org/w/index.php?oldid=2519008628&title=Q120914665#P1733): direct Steam application ID 1584940 under Identifiers. [Official Steam listing](https://store.steampowered.com/app/1584940) has the standalone 2023 game and separate acquisition action; exclude the supporter pack and bundles.
- [BAD END THEATER, Q122376793, revision 2472030587](https://www.wikidata.org/w/index.php?oldid=2472030587&title=Q122376793#P1733): direct Steam application ID 1764390 under Identifiers. [Official Steam listing](https://store.steampowered.com/app/1764390), [developer itch release](https://nomnomnami.itch.io/bad-end-theater) and [Google Play](https://play.google.com/store/apps/details?id=com.nomnomnami.badendtheater) are the same NomnomNami base game; the itch purchase lists the matching Android package and a Steam key. Exclude soundtrack/art collection and bundles.

Both historical identifiers read through Permanent link. Only factual identifiers and links; [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured data; no copied artwork, descriptions, reviews, inferred gameplay or universal installation claims.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-146.real.json examples/reviewed-mixed-batch-148-2026-12-10.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-146.real.json examples/reviewed-mixed-batch-148-2026-12-10.json /tmp/playmancer-148.json
cmp /tmp/playmancer-148.json examples/catalog.multistore-148.real.json
node --test test/reviewed-mixed-148.test.js
```

Expected 148 profiles, 147 supported-store-linked; 140 Steam, 30 Google Play and 25 itch links (195 destinations). All 146 prior games and 103 sources unchanged. No added gameplay facts or ranking change. Default remains 146; exact binding, cumulative browser checks and separate promotion remain required.

Exact-source V8 validation, screener and importer checks passed (42 assertions; restricted HTTPS adapter); native Node CLI, integrated build and browser NOT_RUN in this wake. Require hosted CI and later independent acceptance.
