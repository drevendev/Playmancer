# Reviewed mixed storefront expansion: 122-profile candidate

Refs #268. Reviewed December 4, 2026. Base: `catalog.multistore-121.real.json` (blob `5371d9bedbfcc6f968eb2e755f11f7b7a0430615`).

- **Esoteric Ebb**: [Q131438861, revision 2571408301](https://www.wikidata.org/w/index.php?title=Q131438861&oldid=2571408301#P1733) records direct P1733 = 2057760. [Steam 2057760](https://store.steampowered.com/app/2057760) shows the standalone base-game purchase option and March 3, 2026 release, developer Christoffer Bodegård and publisher Raw Fury. Bundles and DLC are not counted. Direct identity and official storefront reviewed December 4.
- **Everlasting Summer**: compose the independently accepted [existing-game enrichment](REVIEWED_STORE_ENRICHMENT.md) from PR #358 before the append-only import. Keep Steam 331470 and add the official Google Play URL on the same canonical game. The existing receipt supplies its identity revision, field rights and prior attribution. Do not count this as an additional game.

Only factual identifiers and links are admitted; no copied store descriptions, media, reviews or new gameplay observations. Wikidata structured identity follows its [CC0 policy](https://www.wikidata.org/wiki/Wikidata:Licensing). No guarantee of regional/device acquisition.

Reproduce with new output paths:

```sh
node scripts/enrich-reviewed-store.mjs examples/catalog.multistore-121.real.json examples/reviewed-store-enrichment-2026-12-04.json /tmp/playmancer-121-enriched.json
node scripts/screen-reviewed-batch.mjs /tmp/playmancer-121-enriched.json examples/reviewed-mixed-batch-122-2026-12-04.json
node scripts/import-reviewed-mixed.mjs /tmp/playmancer-121-enriched.json examples/reviewed-mixed-batch-122-2026-12-04.json /tmp/playmancer-122.json
cmp /tmp/playmancer-122.json examples/catalog.multistore-122.real.json
node --test test/reviewed-mixed-122.test.js
```

Expected 122 distinct base profiles, 121 linked; 114 Steam, 23 Google Play, 18 itch.io links (155 total with overlap). Existing game identities and all prior source receipts are preserved; only Everlasting Summer gains a new store and receipt, and Esoteric Ebb is appended. The enriched intermediate version is not a release. Default remains 121. Require separate exact catalog/evidence binding and release promotion, including both new storefront URL paths, one canonical Everlasting Summer result, and historical basket replay. No public 122-game claim.
