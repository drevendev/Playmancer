# Reviewed mixed-store candidate: 78 games (2026-11-29)

Refs #268. Four additional distinct base games extend the immutable 74-profile snapshot (blob `02bba6d80852c2b457cee868ed82d669f390abb3`). The default release configuration selects 78; public delivery requires exact hosted verification.

| Game | Identity | Official storefront |
| --- | --- | --- |
| Coral Island | [Q107960542](https://www.wikidata.org/wiki/Q107960542) | [Steam](https://store.steampowered.com/app/1158160) |
| Rocksmith 2014 Edition Remastered Learn & Play | [Q15093798](https://www.wikidata.org/wiki/Q15093798) | [Steam](https://store.steampowered.com/app/221680) |
| The Elder Scrolls III: Morrowind | [Q718448](https://www.wikidata.org/wiki/Q718448) | [Steam](https://store.steampowered.com/app/22320) |
| Game Dev Tycoon | [Q13077230](https://www.wikidata.org/wiki/Q13077230) | [Steam](https://store.steampowered.com/app/239820) |

Reviewed 2026-11-29: all four official Steam pages show a base-game purchase action. The Morrowind listing is the Game of the Year edition including the base game and two expansions; count the base once. Rocksmith's current Steam app 221680 is the 2024 Learn & Play edition of the 2013 game, with replacement tracks and compatible legacy DLC, not a second game or a promise that the original licensed soundtrack is sold. See the [publisher's 2023 delisting notice](https://www.ubisoft.com/en-ca/game/rocksmith/plus/news-updates/2aWHQHdEaMlORjQqmJwzmg/rocksmith-2014-leaving-stores) and current storefront edition notes. No tracks, lyrics or DLC metadata are imported. Space Rangers HD and Renowned Explorers remain pending independently retrieved canonical structured identities. Warband's official listing identifies it as a standalone expansion; hold pending explicit base-game eligibility review. No prices, artwork, reviews, descriptions or unreviewed gameplay fields are imported. Wikidata structured identity is CC0; official store links are factual identifiers, not redistributed store content. Region/device availability is not guaranteed.

```sh
node scripts/import-reviewed-mixed.mjs examples/catalog.multistore-74.real.json examples/reviewed-mixed-batch-2026-11-29.json /tmp/playmancer-78.json
node scripts/build-demo.mjs /tmp/playmancer-78 --catalog /tmp/playmancer-78.json
```

78 unique profiles, 77 storefront-linked; 70 Steam, 16 Google Play, 12 itch (overlap). The original 74 games and sources remain unchanged. The default five-file release pins catalog blob `fb021c89e81289c830092665020a73bdc6252e8d` and observation blob `7054d491c729a955d6bc4687cd68e08d27563088`. It retains 30 reviewed profiles, 30 receipts and 122 positive facts unchanged; the other 48 profiles remain unknown, not negative evidence. Default promotion and hosted verification are separate gates. Historical 74 shares remain replayable on the matching local HTTP build; never rewrite the fragment.

```sh
node scripts/build-release.mjs _site-78 --candidate-78
python3 scripts/release-preflight.py _site-78 --candidate-78
```

Historical releases remain available with `--candidate-74` and earlier explicit flags; `--candidate-78` matches the current default. The 78-profile explorer uses pages of 24/24/24/6, with exact identity coverage, comparison filters and unknown-versus-observed comparison. Browser acceptance covers all 47 destinations from seven mixed-store receipt batches.
