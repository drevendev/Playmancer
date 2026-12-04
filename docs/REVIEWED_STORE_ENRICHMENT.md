# Reviewed existing-game storefront enrichment

Refs #268. Reviewed December 4, 2026. This offline path adds a new store to an existing, already reviewed factual mixed-store Wikidata base game. It does not import an additional title, change ranking features, replace a known store, or modify any prior snapshot. Other source types remain outside this first contract.

## First receipt: Everlasting Summer

The existing 121-game catalog (blob `5371d9bedbfcc6f968eb2e755f11f7b7a0430615`) has exactly one `wikidata:q16273544` game with [Steam 331470](https://store.steampowered.com/app/331470). The [official Google Play listing](https://play.google.com/store/apps/details?id=su.sovietgames.everlasting_summer) shows the same title and SovietGames publisher with an Install action. The [Wikidata item, revision 2577630696](https://www.wikidata.org/w/index.php?title=Q16273544&oldid=2577630696) contains the matching Steam and Google Play IDs. Both official pages were read on December 4. No regional/device installation guarantee, copied store text, art, ratings or gameplay metadata.

```sh
node --test test/reviewed-store-enrichment.test.js
node scripts/enrich-reviewed-store.mjs examples/catalog.multistore-121.real.json examples/reviewed-store-enrichment-2026-12-04.json /tmp/playmancer-121-enriched.json
node scripts/validate-catalog.mjs /tmp/playmancer-121-enriched.json --publishable
```

Expected projection: 121 distinct games, 120 linked, 113 Steam / 23 Google Play / 18 itch links (154 total, with overlap). Only the target gains one identifier and link and a new source receipt retaining the prior attribution. The CLI writes a new file exclusively and rejects conflicting identifiers, URLs, same-store replacement, stale receipt versions and unreviewed inputs. Recorded review flags are not automatic proof of identity or legal rights.

The generated version is deliberately not a bound release or the default. Integrate the reviewed enrichment into a later immutable catalog expansion with a distinct version and exact release binding, source routing, store-filter/browser checks and saved basket recovery. Existing 121 bytes and public count remain unchanged. No new game is counted.
