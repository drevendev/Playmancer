# Reviewed mixed storefront expansion: 203-profile candidate

Refs #268. Reviewed December 24, 2026 UTC. Base: catalog.multistore-201.real.json (blob 1bec86188381ee3b0be8652990fa39ea403ff0f9, master 4357c9b9fd7dfa6850fcabf79b8f385fab0b2f1b).

- [Oxygen Not Included, Q28232693 revision 2572316191](https://www.wikidata.org/w/index.php?oldid=2572316191&title=Q28232693#P1733): direct Steam identifier 457140; [Q130720591](https://www.wikidata.org/wiki/Q130720591) explicitly redirects to Q28232693. [Steam](https://store.steampowered.com/app/457140) shows a standalone acquisition action and full release July 30, 2019. Exclude Spaced Out!, soundtrack, other DLC and bundles as separate base games.
- [Don't Starve, Q3208174 revision 2567029895](https://www.wikidata.org/w/index.php?oldid=2567029895&title=Q3208174#P1733): direct Steam identifier 219740; [Q55704302](https://www.wikidata.org/wiki/Q55704302) explicitly redirects to Q3208174. [Steam](https://store.steampowered.com/app/219740) shows standalone acquisition and release April 23, 2013. Do not conflate the base game with Don't Starve Together, Giant Edition, DLC or bundles. No mobile acquisition or device claim in this receipt.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identities; factual titles, identifiers and links only. No store media, descriptions, gameplay observations or universal availability claims.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-201.real.json examples/reviewed-mixed-batch-203-2026-12-24.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-201.real.json examples/reviewed-mixed-batch-203-2026-12-24.json /tmp/playmancer-203.json
cmp /tmp/playmancer-203.json examples/catalog.multistore-203.real.json
node --test test/reviewed-mixed-203.test.js
```

Expected 203 distinct profiles / 202 supported-store-linked; 195 Steam, 38 Google Play, 31 itch (264 unique destinations). All prior 201 games and 158 sources unchanged; new gameplay remains unknown. Default stays 201.

Isolated exact-source V8 replay with a restricted canonical HTTPS adapter passed 39 structural checks, including historical 200-to-201 byte equality, strict validation, receipt screening, unchanged prefix and duplicate/bundle rejection. Native Node CLI, integrated build and browser NOT_RUN in this wake. Require hosted checks and separate exact-head acceptance before binding/promotion. No ranking changes.
