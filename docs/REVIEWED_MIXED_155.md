# Reviewed mixed storefront expansion: 155-profile candidate

Refs #268. Reviewed December 11, 2026. Base: `catalog.multistore-152.real.json` (blob `6095cce5f95e1434be1a0f620e7748f9bf565e91`, master `b082b8fa8e1f65c4b72ef37f22f2e22cd309d720`).

- [Grand Ages: Medieval, Q24860679, revision 2449904145](https://www.wikidata.org/w/index.php?oldid=2449904145&title=Q24860679#P1733): direct Steam application ID under Identifiers is 310470. [Official Steam listing](https://store.steampowered.com/app/310470) shows the released base game (September 25, 2015) and its own purchase control.
- [Urban Empire, Q29888270, revision 2401767914](https://www.wikidata.org/w/index.php?oldid=2401767914&title=Q29888270#P1733): direct Steam application ID under Identifiers is 352550. [Official Steam listing](https://store.steampowered.com/app/352550) shows the released base game (January 20, 2017) and its own purchase control.
- [The Universim, Q55080149, revision 2520091636](https://www.wikidata.org/w/index.php?oldid=2520091636&title=Q55080149#P1733): direct Steam application ID under Identifiers is 352720. [Official Steam listing](https://store.steampowered.com/app/352720) shows the released base game (January 22, 2024) and its own purchase control.
Grand Ages: Medieval is distinct from Grand Ages: Rome. The Universim's 2018 early access is not a second game; exclude its Collector's Pack and bundles. No installation or universal availability claim.

[Wikidata CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) for structured identifiers. Factual identifiers, titles and links only. No copied media, descriptions, reviews or inferred gameplay.

Reproduce with fresh output paths:
```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-152.real.json examples/reviewed-mixed-batch-155-2026-12-11.json
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-152.real.json examples/reviewed-mixed-batch-155-2026-12-11.json /tmp/playmancer-155.json
cmp /tmp/playmancer-155.json examples/catalog.multistore-155.real.json
node --test test/reviewed-mixed-155.test.js
```

Expected 155 profiles, 154 supported-store-linked; 147 Steam, 30 Google Play, 25 itch (202 destinations). All prior 152 games and 109 sources unchanged. No added gameplay facts or ranking change. Default remains 152; independent acceptance, exact binding and promotion remain required.

Exact-source V8 validation/importer/screener checks passed (48 assertions, restricted HTTPS adapter); native Node CLI, integrated build and browser NOT_RUN locally. Require hosted Verify and later separate acceptance.
