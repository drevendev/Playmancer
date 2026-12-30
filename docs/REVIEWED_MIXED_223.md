# Reviewed mixed storefront expansion: 223-profile candidate

Refs #268. Reviewed December 30, 2026 UTC. Base: catalog.multistore-221.real.json (blob 12eb199c20fcf31f0c304bf32116be0915949e20, master 28ecf98587552fa5b24c3acbd485e2a3c89ea46a).

- [Happy Game](https://store.steampowered.com/app/1206060): Amanita Design standalone base game, released October 28, 2021; standalone purchase separate from the soundtrack and bundle. Canonical [Wikidata Q104522019](https://www.wikidata.org/wiki/Q104522019), [pinned revision 2570000903](https://www.wikidata.org/w/index.php?title=Q104522019&oldid=2570000903#P1733) records direct Steam application ID 1206060. The proposed itch listing could not be independently retrieved; not admitted as a store destination.
- [Alba: A Wildlife Adventure](https://store.steampowered.com/app/1337010): ustwo games standalone base game, released on Steam December 11, 2020; separate purchase from the collection bundle. Canonical [Wikidata Q104529092](https://www.wikidata.org/wiki/Q104529092), [pinned revision 2576569376](https://www.wikidata.org/w/index.php?title=Q104529092&oldid=2576569376#P1733) records direct Steam application ID 1337010.

Both pinned item pages and the standalone Steam storefronts were read. Only factual identifiers, titles and links; no store content or unreviewed features. No regional or device availability claim. No historical records or ranking changed.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-221.real.json examples/reviewed-mixed-batch-223-2026-12-30.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-221.real.json examples/reviewed-mixed-batch-223-2026-12-30.json /tmp/playmancer-223.json
cmp /tmp/playmancer-223.json examples/catalog.multistore-223.real.json
node --test test/reviewed-mixed-223.test.js
```

Expected 223 profiles / 222 supported-store-linked; 215 Steam, 38 Google Play, 35 itch (288 destinations). Prior 221 games and 178 sources unchanged. Gameplay evidence stays unknown. Default remains 221.

Exact-source isolated JavaScript replay with a restricted canonical-HTTPS adapter: 42 assertions passed, including byte-identical prior 220-to-221 projection, strict screening, unchanged prior records, exact IDs/links and negative cases. Native Node CLI, integrated build and browser NOT_RUN in this wake; require hosted checks and later independent acceptance before binding or promotion.
