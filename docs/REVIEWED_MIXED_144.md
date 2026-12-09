# Reviewed mixed storefront expansion: 144-profile candidate

Refs #268. Reviewed December 9, 2026. Base: `catalog.multistore-142.real.json` (blob `9db8b548cb7498383b0af6ac2b0fe093660bb87a`, master `f9f59f115bd9ece694bcf4fc6c5a2182d6762b3e`).

- [Crusader Kings II, Q677869, revision 2569237754](https://www.wikidata.org/w/index.php?title=Q677869&oldid=2569237754#P1733): direct Steam application ID 203770 under Identifiers. [Official Steam listing](https://store.steampowered.com/app/203770) shows the 2012 standalone free base game and its Play Game action, separate from subscription, DLC and bundles. Not Crusader Kings III.
- [Endless Space 2, Q30095053, revision 2573849610](https://www.wikidata.org/w/index.php?title=Q30095053&oldid=2573849610#P1733): direct Steam application ID 392110 under Identifiers. [Official Steam listing](https://store.steampowered.com/app/392110) shows the released 2017 base game with a separate purchase action, not the Starter/Definitive bundles or DLC. Title follows the structured item, omitting storefront trademark decoration.

Both historical items were reached via Wikipedia item navigation and Wikidata Permanent link; inspected the top-level identifier rather than nested references. Only factual identifiers and links, [Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured data; no copied descriptions, artwork, reviews, inferred gameplay or universal installation claims.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-142.real.json examples/reviewed-mixed-batch-144-2026-12-09.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-142.real.json examples/reviewed-mixed-batch-144-2026-12-09.json /tmp/playmancer-144.json
cmp /tmp/playmancer-144.json examples/catalog.multistore-144.real.json
node --test test/reviewed-mixed-144.test.js
```

Expected 144 profiles, 143 supported-store-linked; 136 Steam, 29 Google Play and 24 itch links (189 destinations). All 142 prior games and 99 sources unchanged. No added gameplay facts or ranking change. Default remains 142; exact observation/release binding and cumulative browser checks, historical replay and separate promotion remain required.

Exact-source V8 importer/screener replay reproduced historical 142 bytes and candidate test body passed (42 assertions, restricted HTTPS adapter and assertion harness). Native Node CLI, integrated build and browser NOT_RUN in this wake; require hosted CI and later independent acceptance.
