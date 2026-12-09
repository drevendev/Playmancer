# Reviewed mixed storefront expansion: 146-profile candidate

Refs #268. Reviewed December 9, 2026. Base: `catalog.multistore-144.real.json` (blob `8b21669a361b06bec67e506c40b8ce582a3927f0`, master `46431af3aa27f485edc9a82a619a6712a975b5f2`).

- [Endless Legend, Q18215873, revision 2456459146](https://www.wikidata.org/w/index.php?oldid=2456459146&title=Q18215873#P1733): direct Steam application ID 289130 under Identifiers. [Official Steam listing](https://store.steampowered.com/app/289130) shows the standalone 2014 release with its own acquisition action, separate from DLC, bundles and the sequel.
- [Dungeon of the Endless, Q18642577, revision 2575816669](https://www.wikidata.org/w/index.php?oldid=2575816669&title=Q18642577#P1733): direct Steam application ID 249050 under Identifiers. [Official Steam listing](https://store.steampowered.com/app/249050) shows the standalone 2014 release with its own acquisition action, separate from its Definitive Edition bundle and DLC.

Both exact historical items were read through the Wikidata Permanent link; inspected the top-level identifier rather than nested references. Only factual identifiers and links, [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured data; no copied descriptions, artwork, reviews, inferred gameplay or universal installation claims. Shared franchise is not gameplay similarity evidence.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-144.real.json examples/reviewed-mixed-batch-146-2026-12-09.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-144.real.json examples/reviewed-mixed-batch-146-2026-12-09.json /tmp/playmancer-146.json
cmp /tmp/playmancer-146.json examples/catalog.multistore-146.real.json
node --test test/reviewed-mixed-146.test.js
```

Expected 146 profiles, 145 supported-store-linked; 138 Steam, 29 Google Play and 24 itch links (191 destinations). All 144 prior games and 101 sources unchanged. No added gameplay facts or ranking change. Default remains 144; exact observation/release binding and cumulative browser checks, historical replay and separate promotion remain required.

Exact-source V8 importer/screener replay reproduced historical 144 bytes and candidate test body passed (42 assertions, restricted HTTPS adapter and assertion harness). Native Node CLI, integrated build and browser NOT_RUN in this wake; require hosted CI and later independent acceptance.
