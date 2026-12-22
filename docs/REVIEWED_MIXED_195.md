# Reviewed mixed storefront expansion: 195-profile candidate

Refs #268. Reviewed December 22, 2026 UTC. Base: `catalog.multistore-194.real.json` (blob `68e598c0c6bafd123584c32ec14591777a59a485`, master `35d6be547e6d503698c244784f4c30f936d8b64a`).

- [Triple Town, Q3539503, revision 2577125040](https://www.wikidata.org/w/index.php?oldid=2577125040&title=Q3539503#P1733): direct Steam application ID 209950 and [Google Play app ID](https://www.wikidata.org/w/index.php?oldid=2577125040&title=Q3539503#P3418) com.spryfox.tripletown. [Steam](https://store.steampowered.com/app/209950) offers the released standalone game by Spry Fox; [Google Play](https://play.google.com/store/apps/details?id=com.spryfox.tripletown) lists Spry Fox Inc. and an Install control. Same base game, distinct storefront offers and monetization. No installation or regional compatibility claim.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual titles, identifiers and links only. No gameplay, copied media or descriptions inferred.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-194.real.json examples/reviewed-mixed-batch-195-2026-12-22.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-194.real.json examples/reviewed-mixed-batch-195-2026-12-22.json /tmp/playmancer-195.json
cmp /tmp/playmancer-195.json examples/catalog.multistore-195.real.json
node --test test/reviewed-mixed-195.test.js
```

Expected 195 distinct profiles / 194 supported-store-linked; 187 Steam, 37 Google Play, 28 itch (252 unique destinations). All prior 194 games and 151 sources unchanged; new gameplay remains unknown. Default remains 194.

Exact-source V8 structural replay with restricted canonical HTTPS fixture adapter: 19 checks passed, including byte-identical historical 192-to-194 output and duplicate/bundle rejection. Native Node CLI, integrated build and browser NOT_RUN locally; require hosted Verify/Basket and separate exact-head acceptance before binding/promotion. No ranking changes.
