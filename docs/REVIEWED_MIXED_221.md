# Reviewed mixed storefront expansion: 221-profile candidate

Refs #268. Reviewed December 29, 2026 UTC. Base: catalog.multistore-220.real.json (blob 8c83d7b1af5720ea4f264c88b2cd4ffca46e8283, master d6d16c5508fc5235ab35c9894e8e42fcff51f389).

- [Harmony: The Fall of Reverie](https://store.steampowered.com/app/1966420): DON'T NOD standalone base game, released June 8, 2023; storefront shows a separate purchase from the demo and soundtrack bundle. Canonical [Wikidata Q116734042](https://www.wikidata.org/wiki/Q116734042), [pinned revision 2519424197](https://www.wikidata.org/w/index.php?title=Q116734042&oldid=2519424197#P1733) records direct Steam application ID 1966420 (Windows). Only factual identifiers, title and links; no store content or unreviewed features. No regional or device availability claim.

Feudal Fantasy Incremental and Imagine Lifetimes have standalone Steam offers but their proposed Wikidata identity items could not be replayed in this source review; deferred rather than guessed. No historical records or ranking changed.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-220.real.json examples/reviewed-mixed-batch-221-2026-12-29.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-220.real.json examples/reviewed-mixed-batch-221-2026-12-29.json /tmp/playmancer-221.json
cmp /tmp/playmancer-221.json examples/catalog.multistore-221.real.json
node --test test/reviewed-mixed-221.test.js
```

Expected 221 profiles / 220 supported-store-linked; 213 Steam, 38 Google Play, 35 itch (286 destinations). Prior 220 games and 177 sources unchanged. Gameplay evidence stays unknown. Default remains 220.

Exact-source isolated JavaScript replay with a restricted canonical-HTTPS adapter: 37 assertions passed, including byte-identical prior 218-to-220 projection, strict screening and negative cases. Native Node CLI, integrated build and browser NOT_RUN in this wake; require hosted checks and later independent acceptance before binding or promotion.
