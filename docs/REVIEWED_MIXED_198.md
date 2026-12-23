# Reviewed mixed storefront expansion: 198-profile candidate

Refs #268. Reviewed December 23, 2026 UTC. Base: `catalog.multistore-196.real.json` (blob `e7ab440c444f71b9f5defef442e6f2d6057cc5df`, master `8551433559251d07adb3a336b275591884029677`).

- [Democracy 3, Q16539492 revision 2571293557](https://www.wikidata.org/w/index.php?oldid=2571293557&title=Q16539492#P1733): independently followed the item's permanent link and checked the direct identifier statement (245470). [Steam](https://store.steampowered.com/app/245470) records the Positech Games release on October 14, 2013, and an individual purchase option, distinct from its DLC and collector bundle.
- [Democracy 3: Africa, Q60616813 revision 2511694845](https://www.wikidata.org/w/index.php?oldid=2511694845&title=Q60616813#P1733): independently followed the item's permanent link and checked the direct identifier statement (427470). [Steam](https://store.steampowered.com/app/427470) records the April 12, 2016 release, independent purchase, and explicitly identifies it as a standalone spin-off, not downloadable content requiring the original. The official store title “Democracy 3 Africa” is a reviewed alias of this record only. Neither title is Democracy 4. Do not count bundles or DLC.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identities; factual titles, identifiers and links only. No store media, descriptions, gameplay observations, installation or universal availability claims.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-196.real.json examples/reviewed-mixed-batch-198-2026-12-23.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-196.real.json examples/reviewed-mixed-batch-198-2026-12-23.json /tmp/playmancer-198.json
cmp /tmp/playmancer-198.json examples/catalog.multistore-198.real.json
node --test test/reviewed-mixed-198.test.js
```

Expected 198 distinct profiles / 197 supported-store-linked; 190 Steam, 38 Google Play, 29 itch (257 unique destinations). All prior 196 games and 153 sources unchanged; new gameplay remains unknown. Default stays 196.

Isolated exact-source V8 replay using a restricted canonical HTTPS adapter passed 44 checks, including historical 195-to-196 byte equality, unchanged prefix, alias resolution, exact link uniqueness, duplicate and bundle rejection, and mixed screening. Native Node CLI, integrated build and browser NOT_RUN locally; require hosted checks and separate exact-head acceptance before binding/promotion. No ranking changes.
