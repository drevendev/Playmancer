# Reviewed mixed storefront expansion: 134-profile candidate

Refs #268. Reviewed December 6, 2026. Base: `catalog.multistore-133.real.json` (blob `d3b5453ad55a4a6b8a4704d6141f98c2ce468b90`, master `1dd25e1a5d7d1dfa20ed4fbb5e1c510e3e0e3f5a`).

- [Kentucky Route Zero, Q6392377, revision 2570722697](https://www.wikidata.org/w/index.php?title=Q6392377&oldid=2570722697): pinned direct Steam application ID 231200 and itch.io URL. [Steam](https://store.steampowered.com/app/231200) offers the base game, with a five-episode Season Pass purchase distinct from the optional Blippo+ bundle. Its visible PC Edition title is a reviewed alias, not a second game.
- [Developer itch.io listing](https://cardboardcomputer.itch.io/kentucky-route-zero) offers a downloadable five-act game for purchase. The listing's status metadata says In development; the [developer's own game site](https://kentuckyroutezero.com/) confirms the available complete five-act PC release. Do not count individual interludes, soundtrack, bundle, or an unverified mobile listing as new games.
- Planescape: Torment is deferred: the pinned [Q847638 revision 2569438313](https://www.wikidata.org/w/index.php?title=Q847638&oldid=2569438313) shows Steam 466300 inside a game-mode reference, not a verified top-level exact edition identity. The [Beamdog](https://www.beamdog.com/games/planescape-torment-enhanced/) and [Steam](https://store.steampowered.com/app/466300) pages identify the Enhanced Edition. Do not silently substitute the original work's identity or add a guessed QID.

Only factual identifiers and links, under [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured data; no copied descriptions, artwork, reviews or inferred gameplay. No regional install claim.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-133.real.json examples/reviewed-mixed-batch-134-2026-12-06.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-133.real.json examples/reviewed-mixed-batch-134-2026-12-06.json /tmp/playmancer-134.json
cmp /tmp/playmancer-134.json examples/catalog.multistore-134.real.json
node --test test/reviewed-mixed-134.test.js
```

Expected 134 distinct profiles, 133 supported-store-linked; 126 Steam, 27 Google Play and 20 itch.io links (173 destinations with overlap). All 133 prior games and 90 sources unchanged, one new source, no new gameplay facts or ranking change. Default remains 133 at staging; exact observation/release binding and per-game receipt routing, title/alias/URL browser checks in both stores and historical replay, and separate promotion remain required.

Isolated exact source-function projection and screener passed in V8 with a restricted HTTPS URL adapter, including repeatability, duplicate rejection and prior-record preservation; native Node/build/browser acceptance is not claimed by this diagnostic.
