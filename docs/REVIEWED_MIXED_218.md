# Reviewed mixed storefront expansion: 218-profile candidate

Refs #268. Reviewed December 29, 2026 UTC. Base: catalog.multistore-216.real.json (blob 85bc6df7f86979af49895bc0a3d60fab4b2e072c, master 035116494403827b87ec8569c2e9f63548f5738a).

- [The Binding of Isaac: Rebirth, Q16267631 revision 2583038196](https://www.wikidata.org/w/index.php?oldid=2583038196&title=Q16267631#P1733): direct Steam application ID 250900. [Q130720556](https://www.wikidata.org/wiki/Q130720556) redirects to the same entity. [Steam](https://store.steampowered.com/app/250900) confirms the 2014 standalone remake purchase, separate from Afterbirth, Repentance, soundtrack and bundles.
- [Enter the Gungeon, Q23759338 revision 2523517851](https://www.wikidata.org/w/index.php?oldid=2523517851&title=Q23759338#P1733): direct Steam application ID 311690. [Q23897982](https://www.wikidata.org/wiki/Q23897982) redirects to the same entity. [Steam](https://store.steampowered.com/app/311690) confirms a 2016 standalone game purchase, not the collector upgrade, sequel, Exit the Gungeon or a bundle.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identities; factual titles, IDs and links only. No store media, descriptions, gameplay observations or universal availability claims. Both canonical IDs, redirects, titles and storefront IDs are absent from the base.

Reproduce with fresh output paths:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-216.real.json examples/reviewed-mixed-batch-218-2026-12-29.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-216.real.json examples/reviewed-mixed-batch-218-2026-12-29.json /tmp/playmancer-218.json
cmp /tmp/playmancer-218.json examples/catalog.multistore-218.real.json
node --test test/reviewed-mixed-218.test.js
```

Expected 218 profiles / 217 supported-store-linked; 210 Steam, 38 Google Play, 34 itch (282 destinations). Prior 216 games and 173 sources unchanged. Gameplay evidence stays unknown. Default remains 216.

Exact-source isolated JavaScript replay with a restricted canonical-HTTPS adapter: 37 structural assertions passed, including byte-identical prior 214-to-216 projection, strict screening and negative cases. Native Node CLI, integrated build and browser NOT_RUN in this wake. Require exact hosted checks and later independent acceptance before binding or promotion.
