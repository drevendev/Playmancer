# Reviewed Cyrillic title enrichment: 127 profiles

Refs #268. Reviewed December 5, 2026. Base: `catalog.multistore-127.real.json` (blob `d6ef0078fe0a6a369c0ee58fafd07616766833b1`).

The [canonical Wikidata item](https://www.wikidata.org/wiki/Q110740273#P1476) records the Russian title «Жизнь и страдания господина Бранте» as a direct P1476 statement and direct P1733=1272160. The current item footer identifies revision 2562472057; a separate historical JSON replay was not accessible. The [publisher's mobile game news](https://ru.101xp.com/news/mobile_brante/40420) corroborates the Russian name and English title. The existing [Steam base game](https://store.steampowered.com/app/1272160) and [Google Play base listing](https://play.google.com/store/apps/details?id=com.xp101.rpg.fearless.fantasy.game) remain unchanged. Do not apply the title to the Chapter 1&2 preview (Steam 1460090) or a sequel.

The existing [CC0 alias-enrichment contract](REVIEWED_ALIAS_ENRICHMENT.md) is unchanged. Add one factual title and an explicit aliases field right to the existing game, retaining its earlier receipt. No new gameplay evidence, descriptions, ranking features or store rights. Everlasting Summer's Russian title is deferred: a Russian sitelink and publisher naming alone do not establish the required structured title on the canonical CC0 item.

Reproduce with a fresh output path:
```sh
node scripts/enrich-reviewed-alias.mjs examples/catalog.multistore-127.real.json examples/reviewed-alias-enrichment-127-cyrillic-2026-12-05.json /tmp/playmancer-127-cyrillic.json
cmp /tmp/playmancer-127-cyrillic.json examples/catalog.multistore-127-cyrillic.real.json
node --test test/reviewed-alias-127-cyrillic.test.js
```

Expected 127 profiles, 126 with supported storefronts, 161 destinations (119 Steam, 23 Google Play, 19 itch.io). Exactly one existing game changes its alias/source binding; all prior sources and historical bytes are preserved. This candidate is not the default release. Before promotion, independently bind the unchanged observation records, route the new receipt, verify exact and partial uppercase Cyrillic and English search on 390/1280, both store scopes and direct official URLs, no preview match, and versioned basket recovery without rewriting historical state.
