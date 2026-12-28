# Reviewed mixed storefront expansion: 212-profile candidate

Refs #268. Reviewed December 28, 2026 UTC. Base: catalog.multistore-210.real.json (blob b2f8e1ad4e2934199d11630a1aaa19b87c5e3675, master 7a41e63602cf6197b213ee3c756427699bb206c3).

- [Civilization III, Q2374 revision 2562195468](https://www.wikidata.org/w/index.php?oldid=2562195468&title=Q2374#P1733): direct Steam application ID 3910, English title and short name. [Steam](https://store.steampowered.com/app/3910) sells Civilization III Complete, containing the original game and its expansions; one base-game record only. Keep Civilization IV, V and VI separate.
- [Half-Life, Q279744 revision 2588770231](https://www.wikidata.org/w/index.php?oldid=2588770231&title=Q279744#P1733): direct Steam application ID 70. [Steam](https://store.steampowered.com/app/70) confirms the 1998 standalone Valve game and purchase option. Exclude collections, soundtrack, Source edition and sequel from this addition.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identities; factual titles, identifiers and links only. No imported store media, descriptions, gameplay observations or universal availability claims.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-210.real.json examples/reviewed-mixed-batch-212-2026-12-28.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-210.real.json examples/reviewed-mixed-batch-212-2026-12-28.json /tmp/playmancer-212.json
cmp /tmp/playmancer-212.json examples/catalog.multistore-212.real.json
node --test test/reviewed-mixed-212.test.js
```

Expected 212 profiles / 211 supported-store-linked; 204 Steam, 38 Google Play, 34 itch (276 unique destinations). All prior 210 games and 167 sources unchanged. Gameplay evidence stays unknown. Default remains 210.

Exact-source isolated JavaScript replay with a narrow canonical-HTTPS adapter passed 48 structural assertions, including byte-identical previous 209-to-210 projection, strict screening, duplicate and invalid receipt rejection. Native Node CLI, integrated build and browser NOT_RUN in this wake; require hosted CI and separate exact-head acceptance before binding or promotion.
