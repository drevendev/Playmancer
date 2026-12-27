# Reviewed mixed storefront expansion: 208-profile candidate

Refs #268. Reviewed December 27, 2026 UTC. Base: catalog.multistore-207.real.json (blob 81cf11a60aca2f6ba142cb98a1a2e114b0c61433, master b5f5534b62b5b6c98684b0d6ee767219c71e2d47).

- [Civilization IV, Q2377 revision 2553609252](https://www.wikidata.org/w/index.php?oldid=2553609252&title=Q2377#P1733): direct Steam identifier 3900. The current [Q116770418](https://www.wikidata.org/wiki/Q116770418) redirects to Q2377; retain that external identity once, not as a second game. The reviewed English names “Civilization IV” and “Sid Meier's Civilization IV” belong to the same item. [Steam](https://store.steampowered.com/app/3900) lists a separate purchase for the 2005 base game, distinct from the Complete Edition package, Warlords, Beyond the Sword and Colonization. This is not Civilization V or VI.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identities; factual titles, identifiers and links only. No store media, descriptions, gameplay observations or universal availability claims. Franchise membership does not establish recommendation fit.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-207.real.json examples/reviewed-mixed-batch-208-2026-12-27.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-207.real.json examples/reviewed-mixed-batch-208-2026-12-27.json /tmp/playmancer-208.json
cmp /tmp/playmancer-208.json examples/catalog.multistore-208.real.json
node --test test/reviewed-mixed-208.test.js
```

Expected 208 distinct profiles / 207 supported-store-linked; 200 Steam, 38 Google Play, 34 itch (272 unique destinations). All prior 207 games and 164 sources unchanged; new gameplay remains unknown. Default stays 207.

Isolated exact-source V8 replay using a restricted HTTPS adapter passed 36 structural checks, including historical 206-to-207 byte equality, unchanged prefixes, receipt screening, identity/alias resolution and duplicate, bundle and alias collision rejection. Native Node CLI, integrated build and browser NOT_RUN locally (GitHub DNS failure in the local container). Require hosted checks and separate exact-head acceptance before binding/promotion.
