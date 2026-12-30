# Reviewed mixed storefront expansion: 235-profile candidate

Refs #268. December 30, 2026 UTC. Base: `catalog.multistore-225.real.json` (blob `476ad675328219f39d06a9b83e0a42ec6ea2ef1d`, master `879b1ad0b1aaea2742ebeb9f13e6a1f57738e652`). Adopt the ten reviewed receipts accepted in PR #580 ([source review](INCREMENTALDB.md)); only the snapshot ID changes. All thirteen official destinations were re-opened on December 30. The original source receipt remains immutable. Tiny Idle Reborn is a small released standalone experiment with a completion condition, not an asserted polished commercial release; its author describes it as demo-style in a comment. No unsupported mechanics, platforms, cross-save, price, regional or device claims are inferred.

Expected candidate: 235 profiles, 234 with supported storefronts, 303 unique destinations (220 Steam, 41 Google Play, 42 itch.io). All prior 225 games and 182 source receipts are preserved. No default, observation binding, or ranking change. This is staging, not publication.

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-225.real.json examples/reviewed-mixed-batch-235-2026-12-30.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-225.real.json examples/reviewed-mixed-batch-235-2026-12-30.json /tmp/playmancer-235.json
cmp /tmp/playmancer-235.json examples/catalog.multistore-235.real.json
node --test test/reviewed-mixed-235.test.js
```

The proposed snapshot was constructed by an isolated structural projection of the merged importer, with explicit name, identity, canonical store and count checks. Native Node CLI/build/browser were not run locally; the checked-in regression requires exact importer byte reproduction in CI. Separate later review, binding, promotion and served-revision verification remain required.
