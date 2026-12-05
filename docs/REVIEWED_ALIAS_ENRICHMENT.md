# Reviewed existing-game alias enrichment

Refs #268. Reviewed December 5, 2026. A separate immutable candidate lets the existing
Golf Club Nostalgia record be found by its former title, Golf Club: Wasteland.
The [Wikidata item](https://www.wikidata.org/wiki/Q97212081) records that title and
Steam 1556870; the current [Steam listing](https://store.steampowered.com/app/1556870)
offers Golf Club Nostalgia. The [publisher's July 26, 2023 rename announcement](https://store.steampowered.com/news/app/1556870/view/3687936405115928383)
corroborates that the change is a name change, not another game.
The prior pinned identity receipt is recorded in REVIEWED_MIXED_125.md; this
review used the current indexed item, not a fresh retrieval of that historical revision.

The narrow offline enrichment contract accepts one CC0 alternate title from the
existing canonical Wikidata item, only for an already reviewed factual mixed-store
base game. It binds the prior snapshot and source ID, reserves normalized names,
aliases and canonical IDs, preserves the old source and all other games, adds an
explicit aliases field right and records the reviewed source. Receipt flags are
not independent proof of identity or rights. No descriptions, ranking features,
store changes, automatic admission or publication are involved.

```sh
node --test test/reviewed-alias-enrichment.test.js
node scripts/enrich-reviewed-alias.mjs examples/catalog.multistore-125.real.json examples/reviewed-alias-enrichment-2026-12-05.json /tmp/playmancer-125-alias.json
```

Expected 125 profiles, 124 supported-store-linked, 158 destinations; exactly one
new alias and source receipt, with unchanged canonical ID and historical bytes.
This is an offline preparation, not a bound or deployed release. Integrate the
receipt into a subsequent immutable catalog with separately reviewed evidence
binding, source routing, actual title/alias/URL browser search and saved basket
recovery. Do not edit the existing 125 snapshot or increase its count.
