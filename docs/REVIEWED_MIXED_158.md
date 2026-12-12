# Reviewed mixed storefront expansion: 158-profile candidate

Refs #268. Reviewed December 12, 2026. Base: `catalog.multistore-157.real.json` (blob `07aaa840a6b7c30421f54211ec65a201ff983036`, master `1eb96d4c37ca44ccbbf1b59f651f687710b1cc25`).

- [Mount & Blade: Warband, Q2666353, revision 2569775008](https://www.wikidata.org/w/index.php?oldid=2569775008&title=Q2666353#P1733): direct Steam application ID under Identifiers is 48700. [Official Steam listing](https://store.steampowered.com/app/48700) identifies the released game (2010), offers the game separately, and shows the alternate purchase title Mount and Blade: Warband.
- Eligibility decision resolving the deferral in REVIEWED_MIXED_110.md: although the Steam description calls Warband a standalone expansion, the [TaleWorlds developer FAQ](https://www.taleworlds.com/en/games/warband) explicitly identifies it as an independent sequel that does not require the original game. Admit it as a separate base game on this evidence, not as DLC. Preserve original Mount & Blade (22100) and Bannerlord (261550) as distinct records. Exclude Viking Conquest, Napoleonic Wars, demos, bundles and unverified mobile availability. This is a case-specific decision, not a blanket expansion rule.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual identifiers, titles and links only. No copied media, descriptions, reviews or inferred gameplay.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-157.real.json examples/reviewed-mixed-batch-158-2026-12-12.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-157.real.json examples/reviewed-mixed-batch-158-2026-12-12.json /tmp/playmancer-158.json
cmp /tmp/playmancer-158.json examples/catalog.multistore-158.real.json
node --test test/reviewed-mixed-158.test.js
```

Expected 158 profiles, 157 supported-store-linked; 150 Steam, 30 Google Play, 25 itch (205 destinations). All prior 157 games and 114 sources unchanged. No added gameplay facts or ranking change. Default remains 157; independent acceptance, exact binding and promotion remain required.

Exact-source V8 validation/importer/screener checks passed (restricted HTTPS adapter; 31 assertions); native Node CLI, integrated build and browser NOT_RUN in this transaction. Require hosted Verify and later separate acceptance.
