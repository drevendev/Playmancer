# Reviewed mixed-store expansion: 87-profile staging candidate

Refs #268. Reviewed 2026-11-29. Base: `catalog.multistore-84.real.json` (blob `41f5f8bfba700b7e1eb32ffb31024c1bd363fb62`).

| Base game | Identity | Official storefront |
| --- | --- | --- |
| City Tales - Medieval Era | [Q131398341](https://www.wikidata.org/wiki/Q131398341) | [steam](https://store.steampowered.com/app/3265070) |
| Griftlands | [Q48835431](https://www.wikidata.org/wiki/Q48835431) | [steam](https://store.steampowered.com/app/601840) |
| Chinese Parents | [Q60990877](https://www.wikidata.org/wiki/Q60990877) | [googleplay](https://play.google.com/store/apps/details?id=com.cig.chineseparents.gp), [steam](https://store.steampowered.com/app/736190) |

The direct Wikidata items contain matching Steam application IDs. Each Steam listing displays an independent base-game purchase action. Chinese Parents has an install listing from Littoral Games on Google Play; [release records](https://www.mobygames.com/game/128671/chinese-parents/releases/) corroborate the Android port of the same base game. The mobile listing contains in-app purchases, not a claim of a free full game. No prices, descriptions, art, reviews or gameplay attributes were copied. Device and regional availability remain unverified. See [structured-data license](https://www.wikidata.org/wiki/Wikidata:Licensing).

Three additional Steam leads (214730, 296970, 1244800) have purchase actions but direct canonical-item verification was unavailable; they are not admitted in this snapshot.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-84.real.json examples/reviewed-mixed-batch-2026-11-29c.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-84.real.json examples/reviewed-mixed-batch-2026-11-29c.json /tmp/playmancer-87.json
cmp /tmp/playmancer-87.json examples/catalog.multistore-87.real.json
node --test test/reviewed-mixed-87.test.js
```

Expected: 87 distinct profiles, 86 linked base games, 79 Steam / 17 Google Play / 12 itch.io (overlap). The previous 84 snapshot remains immutable and selected by default. Separate release binding, browser acceptance, promotion and hosted verification remain required.
