# Reviewed Steam expansion: 84-profile staging candidate

Refs #268. Reviewed 2026-11-29. Base: `catalog.multistore-78.real.json` (blob `fb021c89e81289c830092665020a73bdc6252e8d`).

| Base game | Canonical identity | Official storefront |
| --- | --- | --- |
| Millennia | [Q122752631](https://www.wikidata.org/wiki/Q122752631) | [Steam 1268590](https://store.steampowered.com/app/1268590) |
| Age of Wonders 4 | [Q118136551](https://www.wikidata.org/wiki/Q118136551) | [Steam 1669000](https://store.steampowered.com/app/1669000) |
| Lords and Villeins | [Q108857889](https://www.wikidata.org/wiki/Q108857889) | [Steam 1287530](https://store.steampowered.com/app/1287530) |
| Minion Masters | [Q86726045](https://www.wikidata.org/wiki/Q86726045) | [Steam 489520](https://store.steampowered.com/app/489520) |
| Medieval Dynasty | [Q99710515](https://www.wikidata.org/wiki/Q99710515) | [Steam 1129580](https://store.steampowered.com/app/1129580) |
| Spellcaster University | [Q106804284](https://www.wikidata.org/wiki/Q106804284) | [Steam 895620](https://store.steampowered.com/app/895620) |

Each identity's Steam identifier was cross-checked against its released base-game storefront. The signed-out storefront displayed a base purchase action (five games) or a free play action (Minion Masters). Regional purchase/install availability is not guaranteed. DLC and bundles are not new games. Only factual titles, identifiers and canonical links are retained; no copied descriptions, prices, media, ratings or reviews. Gameplay fields remain unknown. See [Wikidata's structured-data license](https://www.wikidata.org/wiki/Wikidata:Licensing).

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-78.real.json examples/reviewed-mixed-batch-2026-11-29b.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-78.real.json examples/reviewed-mixed-batch-2026-11-29b.json /tmp/playmancer-84.json
cmp /tmp/playmancer-84.json examples/catalog.multistore-84.real.json
node --test test/reviewed-mixed-84.test.js
```

Expected candidate: 84 distinct profiles, 83 linked base games, 76 Steam / 16 Google Play / 12 itch.io (overlap). The previous 78 snapshot and all its sources are immutable. This data-only candidate is not a release: the default build remains 78, and release binding, evidence routing, browser checks, separate promotion and hosted verification are required. A structural screen is not a source approval or deployment.
