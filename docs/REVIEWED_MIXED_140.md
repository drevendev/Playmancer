# Reviewed mixed storefront expansion: 140-profile candidate

Refs #268. Reviewed December 8, 2026. Base: `catalog.multistore-138.real.json` (blob `9ed6a09f5ea991ee33410bb0589d55a34b8216db`, master `09adfcc5550dd67e2c502b0daa3875477d8d6a1b`).

- [80 Days, Q17985365, revision 2571829508](https://www.wikidata.org/w/index.php?title=Q17985365&oldid=2571829508#P1733): direct Steam application ID 381780 under Identifiers. The [developer release press kit](https://www.inklestudios.com/press/80days/) links the [standalone Steam offer](https://store.steampowered.com/app/381780) and [Google Play offer](https://play.google.com/store/apps/details?id=com.inkle.eightydays). Original 2014 and PC 2015 release years represent one game. The 2005 namesake Q2818462 is not this work. Android identity is attributed to the publisher/store, not inferred from Steam.
- [A Highland Song, Q123755780, revision 2577140443](https://www.wikidata.org/w/index.php?title=Q123755780&oldid=2577140443#P1733): direct Steam application ID 1240060 under Identifiers. The [developer press kit](https://www.inklestudios.com/press/a-highland-song/) identifies the December 2023 release and [standalone Steam offer](https://store.steampowered.com/app/1240060). The soundtrack and deluxe bundle are not separate base games.

The pinned Wikidata pages were independently reached through their permanent links and the direct identifier statements inspected, not nested reference matches. The publisher links and standalone purchase offers were read separately. No installation or universal regional availability claim. Only factual identifiers and links, [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured data; no copied descriptions, images, reviews or inferred gameplay. The previous Overboard! deferral is unchanged.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-138.real.json examples/reviewed-mixed-batch-140-2026-12-08.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-138.real.json examples/reviewed-mixed-batch-140-2026-12-08.json /tmp/playmancer-140.json
cmp /tmp/playmancer-140.json examples/catalog.multistore-140.real.json
node --test test/reviewed-mixed-140.test.js
```

Expected 140 distinct profiles, 139 supported-store-linked; 132 Steam, 28 Google Play and 23 itch.io links (183 destinations with overlap). All 138 previous games and 95 sources remain unchanged. No added gameplay facts or ranking change. Default remains 138; exact observation/release binding and per-game receipts, cumulative title/URL browser checks and historical replay, and separate promotion remain required.

Exact-source V8 importer and screener passed with a restricted HTTPS adapter: repeatability, prior records, two ready rows, unique links and duplicate/bundle rejection. Native Node CLI, integrated build and browser are NOT_RUN in this wake; require hosted CI and independent later acceptance.
