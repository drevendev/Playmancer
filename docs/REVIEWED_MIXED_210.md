# Reviewed mixed storefront expansion: 210-profile candidate

Refs #268. Reviewed December 27, 2026 UTC. Base: catalog.multistore-209.real.json (blob 70ab41b8596c5f317762d1268065d4044b38d489, master f033848602c09932331a0d1bbb47da7dc8bf83bc).

- [Knights of Honor, Q258530 revision 2568894205](https://www.wikidata.org/w/index.php?oldid=2568894205&title=Q258530#P1733): direct Steam identifier 25830, English title, and separate sequel relationship. [Steam](https://store.steampowered.com/app/25830) shows the standalone game and its own purchase option, with a May 10, 2005 storefront release date. Knights of Honor II: Sovereign (Q122383997 / Steam 736820) remains a separate existing record. No gameplay claims are inherited.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identities; factual titles, identifiers and links only. No imported store media, descriptions, gameplay observations or universal availability claims.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-209.real.json examples/reviewed-mixed-batch-210-2026-12-27.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-209.real.json examples/reviewed-mixed-batch-210-2026-12-27.json /tmp/playmancer-210.json
cmp /tmp/playmancer-210.json examples/catalog.multistore-210.real.json
node --test test/reviewed-mixed-210.test.js
```

Expected 210 distinct profiles / 209 supported-store-linked; 202 Steam, 38 Google Play, 34 itch (274 unique destinations). All prior 209 games and 166 sources unchanged. Gameplay evidence remains unknown. Default stays 209.

Independent JavaScript projection reproduced the previous 208-to-209 snapshot byte-for-byte; 24 structural assertions passed. Native Node importer/screener, integrated build and browser NOT_RUN in this wake; require hosted CI and separate exact-head acceptance before binding or promotion.
