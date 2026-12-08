# Reviewed mixed storefront expansion: 142-profile candidate

Refs #268. Reviewed December 8, 2026. Base: `catalog.multistore-140.real.json` (blob `efc036b8655154690a9ed1aab9126674bed0fcab`, master `e641e5f4eaabf0c16392e51d9c2d80866a32f7c9`).

- [Overboard!, Q107089412, revision 2577134057](https://www.wikidata.org/w/index.php?title=Q107089412&oldid=2577134057#P1733): direct Steam application ID 1546920 under Identifiers. The [developer release press kit](https://www.inklestudios.com/press/overboard/) confirms the 2021 release and Android port; independently read [Steam](https://store.steampowered.com/app/1546920), [Google Play](https://play.google.com/store/apps/details?id=com.InkleLtd.Overboard) and [developer itch.io](https://inkle.itch.io/overboard) offers. The itch page lists Released, a downloadable Windows build and the Steam link. This is not the 1997 namesake Shipwreckers!.
- [Expelled!, Q133264078, revision 2523241787](https://www.wikidata.org/w/index.php?title=Q133264078&oldid=2523241787#P1733): direct Steam application ID 2963890 under Identifiers, independently read from the pinned history revision. The [developer press kit](https://www.inklestudios.com/press/expelled/) confirms the March 12, 2025 release and the [standalone Steam offer](https://store.steampowered.com/app/2963890) was available. The [series bundle](https://store.steampowered.com/bundle/50478/) and demo are not additional base games.

The historical items were reached via normal permanent-link/history navigation; direct identifier statements were inspected, not nested reference matches. No installation or universal regional availability claim. Only factual identifiers and links, [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured data; no copied descriptions, artwork, reviews or inferred gameplay.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-140.real.json examples/reviewed-mixed-batch-142-2026-12-08.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-140.real.json examples/reviewed-mixed-batch-142-2026-12-08.json /tmp/playmancer-142.json
cmp /tmp/playmancer-142.json examples/catalog.multistore-142.real.json
node --test test/reviewed-mixed-142.test.js
```

Expected 142 distinct profiles, 141 supported-store-linked; 134 Steam, 29 Google Play and 24 itch.io links (187 destinations with overlap). All 140 prior games and 97 sources unchanged. No added gameplay facts or ranking change. Default remains 140; exact observation/release binding and per-game receipts, cumulative title/URL browser checks and historical replay, and separate promotion remain required.

Exact-source V8 importer/screener and candidate test body passed (42 assertions, restricted HTTPS adapter and assertion harness). Native Node CLI, integrated build and browser NOT_RUN in this wake; require hosted CI and independent later acceptance.
