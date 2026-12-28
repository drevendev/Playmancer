# Reviewed mixed storefront expansion: 213-profile candidate

Refs #268. Reviewed December 28, 2026 UTC. Base: catalog.multistore-212.real.json (blob b1628fba24433d6ff942b6cc5fe6d9b6b21e9d2d, master 8bec8a459b69fefcba6d01f59f05b1c9edc57dfd).

- [Age of Empires II: Definitive Edition, Q63463133 revision 2574014926](https://www.wikidata.org/w/index.php?oldid=2574014926&title=Q63463133#P1733): direct Steam application ID 813780, English title and reviewed aliases Age of Empires 2: Definitive Edition and AoE2DE. [Steam](https://store.steampowered.com/app/813780) confirms the 2019 released remaster and acquisition package including the base game and three DLCs. Count the playable base game once, not the package, original Age of Kings, separate HD edition, or DLC. Neither the title family nor the exact identifiers occurred in the reviewed base.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identities; factual titles, identifiers and links only. No imported store media, descriptions, gameplay observations or universal availability claims.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-212.real.json examples/reviewed-mixed-batch-213-2026-12-28.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-212.real.json examples/reviewed-mixed-batch-213-2026-12-28.json /tmp/playmancer-213.json
cmp /tmp/playmancer-213.json examples/catalog.multistore-213.real.json
node --test test/reviewed-mixed-213.test.js
```

Expected 213 profiles / 212 supported-store-linked; 205 Steam, 38 Google Play, 34 itch (277 destinations). Prior 212 games and 169 sources unchanged. Gameplay evidence stays unknown. Default remains 212.

Exact-source isolated JavaScript replay with a narrow canonical-HTTPS adapter passed 35 structural assertions, including byte-identical previous 210-to-212 projection, strict screening, duplicate and invalid receipt rejection. Native Node CLI, integrated build and browser NOT_RUN in this wake; require hosted CI and separate exact-head acceptance before binding or promotion.
