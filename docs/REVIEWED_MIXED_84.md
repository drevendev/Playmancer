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

Expected candidate: 84 distinct profiles, 83 linked base games, 76 Steam / 16 Google Play / 12 itch.io (overlap). The previous 78 snapshot and all its sources are immutable. The default five-file release pins catalog blob `41f5f8bfba700b7e1eb32ffb31024c1bd363fb62` and observation blob `436338691d77e532a632efeb182042cdb2eab0f4`. All 30 reviewed profiles, 30 receipts and 122 positive facts are preserved; the other 54 profiles remain unknown. The default release configuration selects 84; public delivery requires exact hosted verification. A structural screen is not a source approval or deployment.

```sh
node scripts/build-release.mjs _site-84 --candidate-84
python3 scripts/release-preflight.py _site-84 --candidate-84
python3 scripts/browser-mixed-84-acceptance.py
```

The explorer uses pages of 24/24/24/12. Browser acceptance covers 53 official destinations across eight receipt batches at 390 and 1280 px, including the original 78 basket replay on its matching local build. No share fragment is rewritten.
