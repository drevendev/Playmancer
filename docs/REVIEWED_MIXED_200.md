# Reviewed mixed storefront expansion: 200-profile candidate

Refs #268. Reviewed December 23, 2026 UTC. Base: catalog.multistore-198.real.json (blob a4bb7ca9f9b7dfa11801eb675ce83380903e9285, master 93fdf7f102775d8bd972919e5d124eccd15c7098).

- [The Battle for Wesnoth, Q214142 revision 2568993052](https://www.wikidata.org/w/index.php?oldid=2568993052&title=Q214142#P1733): direct Steam identifier 599390 and itch URL verified on the historical item. Q130723246 and Q16423518 resolve to Q214142. [Steam](https://store.steampowered.com/app/599390) offers the base game for free; [itch](https://wesnoth.itch.io/battle-for-wesnoth) provides stable downloads despite its ongoing-development label. The [developer repository](https://github.com/wesnoth/wesnoth) confirms both distribution channels. Preserve the Steam title as an alias. No Android admission (the current project notes describe an alpha).
- [Endless Sky, Q89181739 revision 2569064041](https://www.wikidata.org/w/index.php?oldid=2569064041&title=Q89181739#P1733): direct Steam identifier 404410 verified on the historical item. [Steam](https://store.steampowered.com/app/404410) offers the released standalone game for free, linked from the [developer repository](https://github.com/endless-sky/endless-sky). Exclude its separate high-DPI DLC and unofficial ports.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identities; factual titles, identifiers and links only. No store media, descriptions, gameplay observations, installation or universal availability claims.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-198.real.json examples/reviewed-mixed-batch-200-2026-12-23.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-198.real.json examples/reviewed-mixed-batch-200-2026-12-23.json /tmp/playmancer-200.json
cmp /tmp/playmancer-200.json examples/catalog.multistore-200.real.json
node --test test/reviewed-mixed-200.test.js
```

Expected 200 distinct profiles / 199 supported-store-linked; 192 Steam, 38 Google Play, 30 itch (260 unique destinations). All prior 198 games and 155 sources unchanged; new gameplay remains unknown. Default stays 198.

Isolated exact-source V8 replay with a restricted canonical HTTPS adapter passed 35 structural checks, including historical 196-to-198 byte equality, strict validation, receipt screening, unchanged prefix, alias resolution and duplicate/bundle rejection. Native Node CLI, integrated build and browser NOT_RUN in this wake. Require hosted checks and separate exact-head acceptance before binding/promotion. No ranking changes.
