# Reviewed mixed storefront expansion: 214-profile candidate

Refs #268. Reviewed December 28, 2026 UTC. Base: catalog.multistore-213.real.json (blob 0289d7a198e0b2cbd10b7322a153848f78dbed6e, master a2c8a32909fc63079757c44f0c6edffdbff96e6c).

- [Age of Empires III: Definitive Edition, Q63464105 revision 2566668054](https://www.wikidata.org/w/index.php?oldid=2566668054&title=Q63464105#P1733): direct Steam application ID 933110, English title and reviewed aliases Age of Empires 3: Definitive Edition and AoE3DE. [Steam](https://store.steampowered.com/app/933110) confirms the 2020 released remaster and a purchase package including the base game and add-ons. Count the playable base game once, not the package, original Age of Empires III, separate DLC, or the distinct Age of Empires II: Definitive Edition. No matching canonical identity, title, alias, or store ID occurred in the reviewed base.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identities; factual titles, identifiers and links only. No imported store media, descriptions, gameplay observations or universal availability claims.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-213.real.json examples/reviewed-mixed-batch-214-2026-12-28.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-213.real.json examples/reviewed-mixed-batch-214-2026-12-28.json /tmp/playmancer-214.json
cmp /tmp/playmancer-214.json examples/catalog.multistore-214.real.json
node --test test/reviewed-mixed-214.test.js
```

Expected 214 profiles / 213 supported-store-linked; 206 Steam, 38 Google Play, 34 itch (278 destinations). Prior 213 games and 170 sources unchanged. Gameplay evidence stays unknown. Default remains 213.

Exact-source isolated JavaScript replay with a narrow canonical-HTTPS adapter passed 40 structural assertions, including byte-identical previous 212-to-213 projection, strict screening, duplicate and invalid receipt rejection. Native Node CLI, integrated build and browser NOT_RUN in this wake; require hosted CI and separate exact-head acceptance before binding or promotion.
