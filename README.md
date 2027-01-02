# Playmancer

**Find your next game by mixing the games you already love.**

**[Try Playmancer in your browser →](https://drevendev.github.io/Playmancer/)** · No account or install required.

1. Open the demo and choose **Try the sample basket**, or search for your own favorites.
2. Adjust the weights if one favorite matters more than the others.
3. See what each recommendation has in common with your picks, what it asks you to compromise on, and where to find it.

If you want to follow new releases, star this repository. Want to help? [See how to contribute](#publication-and-contribution).

## Play in your browser — GitHub Pages

**[🎮 Open Playmancer](https://drevendev.github.io/Playmancer/)** ·
[267-game source receipts](docs/REVIEWED_MIXED_267.md) ·
[Cyrillic title receipt](docs/REVIEWED_ALIAS_127_CYRILLIC.md) ·
[Pages deployment status](https://github.com/drevendev/Playmancer/actions/workflows/pages.yml)

> **Default build:** 267 real games (266 with supported store links), with first-screen browsing. Live availability depends on the deployed revision. The
> [Pages workflow](https://github.com/drevendev/Playmancer/actions/workflows/pages.yml)
> tests the served `master` revision, same-origin Bridge worker, and hosted desktop/mobile
> player journeys after each successful deployment. **This README is not a live
> deployment-status pointer**: check the latest workflow run for the currently served SHA.
> The 267-game default supports Bridge within the sparse route budget: 36 profiles carry recorded genre evidence, and unknown pairs are counted separately.
>
<details>
<summary>How browsing, recommendations and saved picks work</summary>

**Mix your favorites. See the trade-offs.**

Choose one to five favorite profiles, set weights and hard filters, and see why
recommendations fit each preference or require a compromise. Favorites have
**Move up** and **Move down** keyboard-accessible buttons: reorder them without
removing them or losing weights, filters, exclusions or their share-link order.
On narrow real-player screens, the selected-count **Edit favorites** button jumps
straight to the full editor below recommendations. **Back to recommendations**
returns focus without changing the basket. Desktop keeps the side-by-side editor.
The first screen offers
**Browse games** (preserving favorites), **Try the sample basket**, or **Start empty**
(clearing starter favorites without silently changing hard filters). With no
favorites selected, the empty recommendations pane also offers **Browse available
games**; browsing preserves hard filters and share state. With a nonempty
unrestricted basket and no ranked results, documented developer influences may
appear separately from ranking; otherwise browsing is offered. These direct links
do not establish similarity scores, compatibility or a whole-basket match.
No account, paid inference,
tracking, remote assets or runtime API requests are needed. Broad catalog searches
show eight matches at a time, with an explicit **Show more matches** action that
keeps keyboard focus and does not change the shared basket. Already-selected title or alias matches are disclosed even when the search still offers other games; this does not add duplicates or change the shared basket. In the real catalog,
an unmatched game-name, genre or gameplay-fact search offers **Browse available
games** to explore without changing the weighted basket, required filters, or
saved link. Unrecognized storefront URLs retain an explicit no-fetch warning.

</details>

> **Independently inspected LIVE_VERIFIED checkpoint (2026-11-20 UTC):**
> [`3a3e9aca7c6367e51d652718d8e92a92140decbf`](https://github.com/drevendev/Playmancer/commit/3a3e9aca7c6367e51d652718d8e92a92140decbf).
> [Publish Pages #44791754335](https://github.com/drevendev/Playmancer/actions/runs/44791754335)
> passed all four jobs, including the exact-SHA public index, Bridge worker, Gameplay
> Facts explorer and stylesheet gates, saved-basket restoration and hosted desktop/mobile
> journeys. [Verify #44791754242](https://github.com/drevendev/Playmancer/actions/runs/44791754242)
> passed all four jobs. Retained [real HTTPS browser screenshots and reports](https://github.com/drevendev/Playmancer/actions/runs/44791754335/artifacts/14657240923)
> recorded **673/673 player** and **1017/1017 explorer** assertions across Chromium,
> Firefox and WebKit. The Chromium desktop/mobile screenshots were independently inspected.
> This is a dated verification of that commit, **not a promise about the SHA served
> after later deployments**. Check the latest workflow run before assuming a release is live.
> [Issue #124](https://github.com/drevendev/Playmancer/issues/124) remains open:
> an independent native Jekyll publisher has not been disabled, and two distinct
> master commits without competing native output have not yet been proven.
>
> **Earlier inspected checkpoint (2026-11-02):**
> [`9844933255626e804dfa69d98d843128f6a18537`](https://github.com/drevendev/Playmancer/commit/9844933255626e804dfa69d98d843128f6a18537).
> [Publish #41393137711](https://github.com/drevendev/Playmancer/actions/runs/41393137711)
> passed all three jobs and 453/453 hosted browser assertions; its
> [screenshots](https://github.com/drevendev/Playmancer/actions/runs/41393137711/artifacts/13118297068)
> were inspected, including 400% text reflow. This older checkpoint is historical.
> Automated browser checks and screenshots do not certify spoken screen-reader behavior
> or actual browser zoom ([#14](https://github.com/drevendev/Playmancer/issues/14)).

### When Pages is unavailable: run the verified player locally

The production Pages URL can temporarily serve an unbuilt source template while
[the dual-publisher configuration issue](https://github.com/drevendev/Playmancer/issues/124)
remains open. A successful build or deployment API response does **not** mean
Pages is live. The normal public revision/worker/browser gates remain mandatory.

For a separate, runnable copy of the **same checked five-file production payload**:

1. Open [Publish Playmancer Pages runs](https://github.com/drevendev/Playmancer/actions/workflows/pages.yml)
   and choose a `master` run where **Verify and package exact master** passed.
   In **Artifacts**, download `playmancer-player-<40-character SHA>` (GitHub sign-in
   may be required; retained for 14 days), even if the later Pages publish failed.
2. Unzip the artifact into a directory containing `index.html`, `player.css`,
   `bridge-worker.js`, `observations.html` and `.nojekyll`. Confirm the artifact's
   SHA matches the run's `master` commit; do not substitute older versions.
3. In that directory run `python3 -m http.server 8000 --bind 127.0.0.1` and open
   `http://127.0.0.1:8000/`. Serve over HTTP, not `file://`, so the same-origin
   Bridge worker and versioned basket links work normally. Stop with Ctrl-C.

This is a **manual local player**, not a second public host or proof of a
LIVE_VERIFIED Pages release. The verified payload has no account, tracking or
runtime API dependency; external storefront links open only when selected.

### Current real-catalog pilot

The default build selects immutable snapshot
`multi-store-identity-candidate-267-2027-01-02` with **267 identifiable games** (266 with supported storefront links).
Three additional games discovered via IncrementalDB (Dig n Fight, Goblin Must Clean and Moonlit Falls) have four reviewed storefront destinations; see [267-game receipts](docs/REVIEWED_MIXED_267.md). Their gameplay evidence remains unknown.
The preceding four additional games discovered via IncrementalDB (Grape Stomper, Make Me Happy, Potato Please and Sunchaser) have four reviewed storefront destinations; see [264-game receipts](docs/REVIEWED_MIXED_264.md). Their gameplay evidence remains unknown.
The preceding four additional games discovered via IncrementalDB (Idle Breakout, Idlemon, Pibcremental and Yollen) have four independently reviewed storefront destinations; see [260-game receipts](docs/REVIEWED_MIXED_260.md). Their gameplay evidence remains unknown.
The preceding four additional games discovered via IncrementalDB (Creature Card Idle, Idle Dice, Idle Fields and Wizard And Minion Idle) have four independently reviewed storefront destinations; see [256-game receipts](docs/REVIEWED_MIXED_256.md). Their gameplay evidence remains unknown.
The preceding three additional games discovered via IncrementalDB (Idle Bouncer, Idle Skilling and Idle Superpowers) have four independently reviewed storefront destinations; see [252-game receipts](docs/REVIEWED_MIXED_252.md). Their gameplay evidence remains unknown.
The preceding three additional games discovered via IncrementalDB (Cell to Singularity - Evolution Never Ends, Finn Dorset's Institute For Livestock Replication and IdleOn - The Incremental MMO) have five independently reviewed storefront destinations; see [249-game receipts](docs/REVIEWED_MIXED_249.md). Their gameplay evidence remains unknown.
The preceding five additional games discovered via IncrementalDB (AdVenture Capitalist, Idle Wizard, Mr.Mine, Time Clickers and Time Warpers) have eight independently reviewed storefront destinations; see [246-game receipts](docs/REVIEWED_MIXED_246.md). Their gameplay evidence remains unknown.
The preceding six additional games discovered via IncrementalDB have eleven independently reviewed storefront destinations; see [241-game receipts](docs/REVIEWED_MIXED_241.md). Their gameplay evidence remains unknown.
The preceding ten additional games discovered via IncrementalDB have thirteen independently reviewed storefront destinations; see [235-game receipts](docs/REVIEWED_MIXED_235.md). The new games have unknown gameplay evidence, not inferred tags or ranking advantages.
Use **Browse Dreven Games** and choose **itch.io** to find all seven browser releases, including [Rogue Snake and Christmas Stampedeer](docs/REAL_EXPANSION_225.md). Clearing the store filter also shows Circlanoid on Google Play.

Happy Game and Alba: A Wildlife Adventure add two distinct released base games with official Steam destinations; gameplay evidence remains unknown. Harmony: The Fall of Reverie adds one distinct released base game with an official Steam destination; gameplay evidence remains unknown. Cataclysm: Dark Days Ahead and Open Hexagon add two distinct released base games with three official Steam and itch.io destinations; gameplay evidence remains unknown. The Binding of Isaac: Rebirth and Enter the Gungeon add two distinct released base games with official Steam destinations; gameplay evidence remains unknown. Age of Empires IV and Age of Mythology: Retold add two distinct released base games with official Steam destinations and reviewed title aliases; gameplay evidence remains unknown. Age of Empires III: Definitive Edition adds one distinct released base game with the official Steam destination and reviewed aliases Age of Empires 3: Definitive Edition and AoE3DE; gameplay evidence remains unknown. Age of Empires II: Definitive Edition adds one distinct released base game with the official Steam destination and reviewed aliases Age of Empires 2: Definitive Edition and AoE2DE; gameplay evidence remains unknown. Sid Meier\'s Civilization III (also searchable as Civilization III) and Half-Life add two distinct base games with official Steam destinations; Civilization III Complete is counted once, and gameplay evidence remains unknown. Knights of Honor adds one distinct released base game with an official Steam destination, separate from Knights of Honor II: Sovereign; gameplay evidence remains unknown. Knights of Honor II: Sovereign (also searchable as Knights of Honor 2: Sovereign) adds one distinct released base game with an official Steam destination; gameplay evidence remains unknown. Sid Meier's Civilization IV (also searchable as Civilization IV) adds one distinct released base game with an official Steam destination; gameplay evidence remains unknown. Pyre adds one distinct released base game with official Steam and itch.io destinations; gameplay evidence remains unknown. Bastion and Transistor add two distinct released base games with four official Steam and itch.io destinations; gameplay evidence remains unknown. Invisible, Inc. adds one distinct released base game with an official Steam link; gameplay evidence remains unknown. Oxygen Not Included and Don't Starve add two distinct released base games with official Steam links; gameplay evidence remains unknown. VVVVVV adds one released base game with Steam and itch.io destinations; gameplay evidence remains unknown. The Battle for Wesnoth and Endless Sky add two distinct released base games with three official Steam and itch.io destinations; gameplay evidence remains unknown. Democracy 3 and Democracy 3: Africa add two distinct independently sold base games with official Steam links; the latter also has the reviewed alias Democracy 3 Africa. Gameplay evidence remains unknown. Luck be a Landlord adds one released base game with official Steam, Google Play and itch.io destinations; gameplay evidence remains unknown. Triple Town adds one released base game with official Steam and Google Play destinations; gameplay evidence remains unknown. Cozy Grove: Camp Spirit and Spirit Crossing add two distinct released base games with official Steam links; gameplay evidence remains unknown. Lake adds one distinct released base game with an official Steam destination; gameplay evidence remains unknown. Road Not Taken adds one distinct released base game with an official Steam destination; gameplay evidence remains unknown. Balatro adds one distinct released base game with official Steam and Google Play destinations; gameplay evidence remains unknown. Duck Detective: The Secret Salami and Tiny Kingdom add two distinct released base games with three official Steam and Google Play destinations; gameplay evidence remains unknown. Stacklands adds one distinct released base game with official Steam and itch.io links; gameplay evidence remains unknown. Reus 2 adds one distinct released sequel with its official Steam link; gameplay evidence remains unknown. Cozy Grove and Democracy 4 add two distinct released base games with official Steam links; gameplay evidence remains unknown. Hand of Fate 2 adds one distinct released sequel with its official Steam link; gameplay evidence remains unknown. Shattered Pixel Dungeon adds one distinct released base game with official Steam, Google Play and itch.io links; gameplay evidence remains unknown. Loop Hero, Chants of Sennaar and Besiege add three distinct released base games with six official Steam and Google Play destinations; gameplay evidence remains unknown. Choice of Life: Middle Ages adds one distinct released base game with an official Steam link; gameplay evidence remains unknown. Yes, Your Grace and Dice Legacy add two distinct released base games with official Steam links; gameplay evidence remains unknown. Age of Wonders: Planetfall adds one distinct released base game with an official Steam link; gameplay evidence remains unknown. Legion TD 2, Reus and Expeditions: Viking add three distinct released base games with official Steam links; gameplay evidence remains unknown. Amazing Cultivation Simulator, Potionomics and Punch Club add three distinct released base games with official Steam links; gameplay evidence remains unknown. Project Highrise and Sands of Salzaar add two distinct released base games with official Steam links; gameplay evidence remains unknown. Hand of Fate, Tropico 6, Thea: The Awakening and Empire: Total War (also searchable as Total War: EMPIRE – Definitive Edition) add four released base games with official Steam links; gameplay evidence remains unknown. Swords and Sandals Immortals adds one released base game with an official Steam link; gameplay evidence remains unknown. Brutal Legend (also searchable as Brütal Legend) and Pan'orama add two released base games and three official storefront links (Steam and itch.io); gameplay evidence remains unknown. Evil Democracy: 1932 adds one released base game with an official Steam link; gameplay evidence remains unknown. Mount & Blade: Warband adds one independent released sequel with an official Steam link and the reviewed Mount and Blade: Warband alias; gameplay evidence remains unknown. Pathfinder: Kingmaker adds one released base game with an official Steam link and the reviewed Enhanced Plus Edition alias; gameplay evidence remains unknown. Dead in Vinland adds one released base game with an official Steam link; gameplay evidence remains unknown. Grand Ages: Medieval, Urban Empire and The Universim add three distinct released strategy games with official Steam links; gameplay evidence remains unknown. Imperator: Rome adds one released base game with an official Steam link; gameplay evidence remains unknown. Vagrus - The Riven Realms adds one released base game with an official Steam link and the reviewed alias Vagrus: The Riven Realms; gameplay evidence remains unknown. Paladins and Old World add two distinct released base games with official Steam links; gameplay evidence remains unknown. Lakeburg Legacies and BAD END THEATER add two distinct released base games with four official storefront destinations; gameplay evidence remains unknown. Endless Legend and Dungeon of the Endless add two distinct released strategy games with official Steam links; gameplay evidence remains unknown. Crusader Kings II and Endless Space 2 add two distinct released strategy games with official Steam links; gameplay evidence remains unknown. Overboard! and Expelled! add two distinct released Inkle games with four official storefront destinations; gameplay evidence remains unknown. 80 Days and A Highland Song add two distinct released Inkle games with three official storefront destinations; gameplay evidence remains unknown. Frog Detective 3: Corruption at Cowboy County adds one distinct base game with Steam and itch.io links and a reviewed short alias; gameplay evidence remains unknown. Frog Detective 1: The Haunted Island and Frog Detective 2: The Case of the Invisible Wizard add two distinct base games with Steam and itch.io links and reviewed aliases; gameplay evidence remains unknown. Heaven's Vault adds one distinct base game with a Steam link; gameplay evidence remains unknown. Kentucky Route Zero adds one base game with Steam and itch.io links; its PC Edition title is a reviewed alias, not a second game, and gameplay evidence remains unknown. Reigns: Her Majesty and Reigns: Game of Thrones add two separate base games, each with Steam and Google Play links; gameplay evidence remains unknown. Reigns and Goat Simulator add two distinct base games, each with Steam and Google Play links; their gameplay evidence remains unknown. Sovereign Syndicate and Scorn add two distinct base games with Steam links; their gameplay evidence remains unknown. The Life and Suffering of Sir Brante is also searchable by its reviewed Russian title «Жизнь и страдания господина Бранте», on the same game and stores. Beacon Pines and Ampu-Tea add two base games and three storefront destinations. Golf Club: Wasteland is searchable as a former title of Golf Club Nostalgia, not another game. Going Medieval, UnderRail and Golf Club Nostalgia add three distinct base games with Steam links. Esoteric Ebb previously added one base game with a Steam link. Everlasting Summer retains its official Google Play link on the same canonical game; the current 264-game catalog records 343 storefront destinations (245 Steam, 52 Google Play, 46 itch.io). Emily is Away and Everlasting Summer previously added two base games and three recorded Steam and itch.io destinations. Hammerting, Secret Government and Randal's Monday add three base games with recorded Steam links. Everything is Crab adds one base game with Steam and Google Play destinations. Crest - an indirect god sim, Talk to Strangers and HEADLINER add three base games with six recorded Steam and itch.io links. Your Big, Cute Monster Farm and Writer's Rush add two base games with two recorded Steam links. Game Dev Story, Mount & Blade and Ara: History Untold Anniversary Edition add three base games with four recorded storefront links. Rebuild 3: Gangs of Deadsville, Terra Nil and Factory Town add three base games with six recorded storefront links. Swag and Sorcery, Gamedec - Definitive Edition and Godhood add three base games with recorded Steam links. Battle Brothers, Two Point Campus, My Time at Portia, Pentiment, while True: learn() and Knights of Pen and Paper 2 add six base games and eight recorded storefront links. Ropuka's Idle Island, Sid Meier's Civilization V, Kingdom Come: Deliverance, Anno 1800 and Against the Storm remain available. Space Rangers HD: A War Apart, Renowned Explorers: International Society and Terraformers remain available. City Tales - Medieval Era, Griftlands and Chinese Parents remain available; both Chinese Parents stores identify one game. Age of Wonders 4, Millennia, Lords and Villeins, Minion Masters, Medieval Dynasty and Spellcaster University remain available. Coral Island, Rocksmith 2014 Edition Remastered Learn & Play, The Elder Scrolls III: Morrowind and Game Dev Tycoon remain available. Europa Universalis IV, Victoria II, Victoria 3 and The Life and Suffering of Sir Brante remain available; both Sir Brante stores identify one game. Mount & Blade II: Bannerlord, Crusader Kings III, Stellaris and Thea 2: The Shattering remain available. Melvor Idle, Realm Grinder, Vampire Survivors and Graveyard Keeper remain available. Disco Elysium - The Final Cut, Suzerain, I Was a Teenage Exocolonist and The Gardens Between remain available. Peglin, Baba Is You, Dicey Dungeons and A Dance of Fire and Ice remain available. Mindustry, Unciv and Sparklite remain in the catalog; unreviewed genre and gameplay features remain unknown. See [the 223-game release receipts](docs/REVIEWED_MIXED_223.md), [the 221-game release receipts](docs/REVIEWED_MIXED_221.md), [the 220-game release receipts](docs/REVIEWED_MIXED_220.md), [the 218-game release receipts](docs/REVIEWED_MIXED_218.md), [the 216-game release receipts](docs/REVIEWED_MIXED_216.md), [the 214-game release receipts](docs/REVIEWED_MIXED_214.md), [the 213-game release receipts](docs/REVIEWED_MIXED_213.md), [the 212-game release receipts](docs/REVIEWED_MIXED_212.md), [the 210-game release receipts](docs/REVIEWED_MIXED_210.md), [the 209-game release receipts](docs/REVIEWED_MIXED_209.md), [the 208-game release receipts](docs/REVIEWED_MIXED_208.md), [the 207-game release receipts](docs/REVIEWED_MIXED_207.md), [the 206-game release receipts](docs/REVIEWED_MIXED_206.md), [the 204-game release receipts](docs/REVIEWED_MIXED_204.md), [the 203-game release receipts](docs/REVIEWED_MIXED_203.md), [the 201-game release receipts](docs/REVIEWED_MIXED_201.md), [the 200-game release receipts](docs/REVIEWED_MIXED_200.md), [the 198-game release receipts](docs/REVIEWED_MIXED_198.md), [the 196-game release receipts](docs/REVIEWED_MIXED_196.md), [the 195-game release receipts](docs/REVIEWED_MIXED_195.md), [the 194-game release receipts](docs/REVIEWED_MIXED_194.md), [the 192-game release receipts](docs/REVIEWED_MIXED_192.md), [the 191-game release receipts](docs/REVIEWED_MIXED_191.md), [the 190-game release receipts](docs/REVIEWED_MIXED_190.md), [the 189-game release receipts](docs/REVIEWED_MIXED_189.md), [the 187-game release receipts](docs/REVIEWED_MIXED_187.md), [the 186-game release receipts](docs/REVIEWED_MIXED_186.md), [the 185-game release receipts](docs/REVIEWED_MIXED_185.md), [the 183-game release receipts](docs/REVIEWED_MIXED_183.md), [the 182-game release receipts](docs/REVIEWED_MIXED_182.md), [the 181-game release receipts](docs/REVIEWED_MIXED_181.md), [the 178-game release receipts](docs/REVIEWED_MIXED_178.md), [the 177-game release receipts](docs/REVIEWED_MIXED_177.md), [the 175-game release receipts](docs/REVIEWED_MIXED_175.md), [the 174-game release receipts](docs/REVIEWED_MIXED_174.md), [the 171-game release receipts](docs/REVIEWED_MIXED_171.md), [the 168-game release receipts](docs/REVIEWED_MIXED_168.md), [the 166-game release receipts](docs/REVIEWED_MIXED_166.md), [the 162-game release receipts](docs/REVIEWED_MIXED_162.md), [the 161-game release receipts](docs/REVIEWED_MIXED_161.md), [the 159-game release receipts](docs/REVIEWED_MIXED_159.md), [the 158-game release receipts](docs/REVIEWED_MIXED_158.md), [the 157-game release receipts](docs/REVIEWED_MIXED_157.md), [the 156-game release receipts](docs/REVIEWED_MIXED_156.md), [the 155-game release receipts](docs/REVIEWED_MIXED_155.md), [the 152-game release receipts](docs/REVIEWED_MIXED_152.md), [the 151-game release receipts](docs/REVIEWED_MIXED_151.md), [the 150-game release receipts](docs/REVIEWED_MIXED_150.md), [the 148-game release receipts](docs/REVIEWED_MIXED_148.md), [the 146-game release receipts](docs/REVIEWED_MIXED_146.md), [the 144-game release receipts](docs/REVIEWED_MIXED_144.md), [the 142-game release receipts](docs/REVIEWED_MIXED_142.md), [the 140-game release receipts](docs/REVIEWED_MIXED_140.md), [the 138-game release receipts](docs/REVIEWED_MIXED_138.md), [the 137-game release receipts](docs/REVIEWED_MIXED_137.md), [the 135-game release receipts](docs/REVIEWED_MIXED_135.md), [the 134-game release receipts](docs/REVIEWED_MIXED_134.md), [the 133-game release receipts](docs/REVIEWED_MIXED_133.md), [the 131-game release receipts](docs/REVIEWED_MIXED_131.md), [the 129-game release receipts](docs/REVIEWED_MIXED_129.md), [the Cyrillic alias receipt](docs/REVIEWED_ALIAS_127_CYRILLIC.md), [the 127-game release receipts](docs/REVIEWED_MIXED_127.md), [the 125-game release receipts](docs/REVIEWED_MIXED_125.md), [the 122-game release receipts](docs/REVIEWED_MIXED_122.md), [the existing-game storefront enrichment](docs/REVIEWED_STORE_ENRICHMENT.md), [the 121-game release receipts](docs/REVIEWED_MIXED_121.md), [the 119-game release receipts](docs/REVIEWED_MIXED_119.md), [the 116-game release receipts](docs/REVIEWED_MIXED_116.md), [the 115-game release receipts](docs/REVIEWED_MIXED_115.md), [the 112-game release receipts](docs/REVIEWED_MIXED_112.md), [the 110-game release receipts](docs/REVIEWED_MIXED_110.md), [the 107-game release receipts](docs/REVIEWED_MIXED_107.md), [the 104-game release receipts](docs/REVIEWED_MIXED_104.md), [the 101-game release receipts](docs/REVIEWED_MIXED_101.md), [the 95-game release receipts](docs/REVIEWED_MIXED_95.md), [the 90-game release receipts](docs/REVIEWED_MIXED_90.md), [the 87-game release receipts](docs/REVIEWED_MIXED_87.md), [the 84-game release receipts](docs/REVIEWED_MIXED_84.md), [the 78-game release receipts](docs/REVIEWED_MIXED_78.md), [the 74-game release receipts](docs/REVIEWED_MIXED_74.md), [the 70-game release receipts](docs/REVIEWED_MIXED_70.md), [the 66-game release receipts](docs/REVIEWED_MIXED_66.md), [the 62-game release receipts](docs/REVIEWED_MIXED_62.md), [the 58-game release receipts](docs/REVIEWED_MIXED_58.md), [the 54-game release receipts](docs/REVIEWED_MIXED_54.md), [the 51-game release receipts](docs/REAL_EXPANSION_51.md),
[the 35-game release receipts](docs/REAL_EXPANSION_35.md), the
[30-game expansion](docs/REAL_EXPANSION_30.md), the
[previous expansion](docs/REAL_EXPANSION.md), the
[original Wikidata pilot](docs/REAL_PILOT.md), and
[storefront sources/limits](docs/STOREFRONTS.md).

The **ranking interface** uses source-backed genres, selected platform facts and
carefully normalized publisher-authored tags; mechanics and co-op remain unknown
in its scoring snapshot. A **separate source-backed gameplay fact explorer**
(`observations.html`) exposes 122 independently written, dated non-genre facts for
30 real games. The 234 profiles without reviewed facts (including DevMatch and Hades II) remain unreviewed, never verified lacking those features. [Bellbloom source receipts](docs/SEMANTIC_TAGS_BELLBLOOM_CANDIDATE.md) and [earlier dated source receipts](docs/SEMANTIC_TAGS_REVIEWED_29.md) and
[latest 29-profile v2 release-gate audit](docs/REVIEWED_TAG_READINESS_29.md).
This inventory is not a new recommendation mode or a claim of
improved ranking quality. Artwork and third-party descriptions are not copied.
Genre-only matches have at most **30% comparable feature-group coverage**, not
30% confidence or measured recommendation accuracy. Missing mandatory evidence
remains unknown: hard platform/co-op constraints are not silently relaxed.
The real snapshot's recorded platform lists are **positive observations only**:
an unlisted requested platform **cannot qualify a game for ranking**, but this
missing receipt is **unknown support**, not proof that the game cannot run there.
The uncertain partition identifies missing required platform and/or co-op evidence;
confirmed `coop=false` and explicit user exclusions remain actual failures in the
excluded partition. The **genre-fit calculation** is unchanged, but hard-filter
classification and the public **share method identifier** changed to
`feature-overlap-3`; older method-version links fail visibly instead of silently
replaying under revised eligibility semantics.
Outbound store links, including owner-associated games, do not affect ranking.
There is no account, tracking, runtime store API, paid inference or remote asset
dependency.

The 30-basket [scalar diagnostic](docs/EVALUATION_30.md) and independent
50-endpoint [Bridge diagnostic](docs/BRIDGE_EVALUATION_30.md) are reproducible
**offline proxy experiments, not human usefulness studies**. The
[exact-source v3→v4 comparison](docs/BRIDGE_V3_V4_FROZEN_50.md), accepted in
[PR #178](https://github.com/drevendev/Playmancer/pull/178), found **5 routes,
44 no-routes and 1 unavailable endpoint in both versions** on the same 50
ordered tasks at three hops/0.31. No task status or route path changed. V4
relabels missing positive-only platform evidence from failure to unknown,
without allowing that candidate through a hard filter. The negative route
coverage motivates better sourced features, not a claim of measured
player usefulness or recommendation improvement.

### Historical catalogs and share compatibility

The 24-game (`multi-store-genre-pilot-2026-10-28`) and 17-game snapshots
remain available for reproducible builds and prior share links. An older
17-game release was independently [live-verified at `dfb5f668`](https://github.com/drevendev/Playmancer/actions/runs/40540951449)
on 2026-10-27; **that historical verification is not the current release**.
The 12-item Wikidata-only and fictional sample fixtures also remain separate.
Share links pin catalog and method versions; incompatible versions fail visibly
rather than silently substituting newer entries.

## Player capabilities — 267-game pilot

Catalog search prefers whole-name/phrase and exact recorded store-link matches. If a multi-word search finds no whole-phrase match, it can match **all** words across recorded game names/IDs, genre labels and selected positive gameplay facts (for example `Factorio Automating`). Each such result is explicitly marked as partial evidence rather than a recommendation-fit score; unrecorded facts remain unknown. Search neither alters ranking nor relaxes hard filters. The catalog still has limited, non-exhaustive coverage.

The default 267-game snapshot (retaining the reviewed Cyrillic title) powers the player capabilities below.
The earlier 17-game release is historical, not the current Pages catalog.
For isolated tests, `node scripts/build-demo.mjs` builds a fictional
twelve-profile fixture; a separate six-profile synthetic fixture covers aliases,
editions/DLC and unknown metadata. Share links preserve catalog and method
versions: the current site visibly rejects incompatible historical links instead
of silently substituting games from a different snapshot.

- Browse the 267 recorded games directly from the first-screen **Browse games** action, reveal eight results at a time, inspect recorded Steam/Google Play/itch.io links **before adding a favorite**, and add games without losing existing choices. Store links are optional outbound navigation, never automatic requests or a ranking signal. The **Browse by store** selector narrows *catalog discovery* to games with recorded Steam, Google Play or itch.io links; it combines with name/genre search, does not constrain recommendations, and is deliberately not part of shared-basket state. In the production release, catalog discovery also shows the count of individually reviewed **selected positive gameplay facts** and a version-pinned evidence lookup before adding a favorite. A zero-count/unreviewed game is explicitly **unknown**, not known to lack features. Matching a particular fact already provides its more specific source link. The independent fact inventory does not affect ranking, filters or shares; fictional and legacy previews do not invent it.
- Search names (including titles typed without punctuation, such as `Papers Please`), canonical IDs, declared aliases and source-recorded genre labels. Name and alias matches are shown before generic genre or partial gameplay-fact matches, with source-catalog order preserved within each class; this only changes discovery, not recommendation ranking. The real pilot also finds games by independently reviewed **positive gameplay facts** (for example, “Automating production”) and labels that match as **partial evidence**, not verified complete tags; a missing observation is unknown, not a negative. A matched positive fact links to its version-pinned original source in the Gameplay Facts explorer before adding a game. These facts affect catalog discovery only, never fit scores, hard constraints or shared-basket state. Synthetic profiles retain their authored feature-tag search. Add/remove up to five profiles.
- Promote any visible recommendation directly into a new favorite with **Add to favorites**; it receives weight 1, disappears from the candidate list, and preserves filters, share state and keyboard focus. At five favorites the add action is disabled until one is removed.
- Edit explicit integer weights with keyboard controls.
- Compare harmonic **Intersection**, diversified list-level **Blend**, and a weighted
  arithmetic baseline. Union is an evaluation baseline, not an Intersection label.
- Require platform/co-op support. Missing required evidence is unknown, never a pass.
- Inspect a recorded storefront directly from the **Uncertain / Excluded** disclosure even when strict filters abstain. A store page is optional outbound context, **not evidence** that the required platform or co-op feature is supported. Games without recorded store links receive none; inspecting one does not change eligibility, favorites or the shared basket.
- For an uncertain or excluded non-favorite in the real release, open its **version-pinned Gameplay Facts evidence** directly from that same disclosure. The explorer searches by canonical game ID and displays selected partial observations or an explicit unknown; no fact link claims required platform/co-op compatibility, and neither filters nor the shared basket change. Fictional previews contain no real-catalog evidence links.
- Inspect per-seed affinities, evidence coverage, shared features and mismatches.
- In a real-catalog basket containing at least two favorites, expand **Compare recorded facts between favorites** to inspect every favorite pair (up to ten pairs for five games) in the separate version-pinned Gameplay Facts explorer. Pair links preserve selection order, source revisions and the original weighted basket; missing observations remain unknown. The fictional preview does not invent comparisons.
- Recommendation cards now disclose **Extra recorded gameplay overlap** where
  a candidate shares independently written, positive Gameplay Facts with an
  explicit favorite. The compact details panel names each supported favorite
  and trait and offers a direct source-receipt link for that favorite in the
  revision-pinned Gameplay Facts explorer (new tab); 30 partially reviewed
  profiles are available. Absence of this
  disclosure is **not** a mismatch: missing facts remain unknown. These facts
  never enter fit scores, hard filters, rankings, or basket shares. The data
  are pinned to the same catalog/observation revision as the separate explorer;
  no runtime data requests are made.
- Each real-catalog recommendation's **Compare recorded facts with your favorites** disclosure shows the candidate's independently reviewed selected positive fact count (**partial**, or **unreviewed / unknown**), separate from the genre-based fit coverage. Expand it to inspect the candidate's own exact-ID, exact-revision Gameplay Facts sources directly, or choose **any selected favorite** for a pinned two-game comparison in a new tab. Links keep basket order and versions, preserve the original basket, and do **not** alter rankings or hard filters.
- On real-game result cards, expand the **Why [game] matches your basket** / **Why [game] appears in this list** explanation for an additional equal-weight, source-recorded genre-mass proxy per favorite. It reports residual genre emphasis, including shared labels with unequal shares, but **does not change ranking** and does not claim that uniform tag weights are source-supplied importance.
- Hide/restore results and recover explicitly from empty results without silent
  filter relaxation.
- Share ordered IDs/weights, mode, filters, exclusions and catalog/method versions.
- Use visible focus, native 44px-class controls, reduced motion and narrow reflow.

**Bridge two favorites** is a separately labelled experimental route panel, not a
fourth basket-ranking mode. Use **Explore Bridge routes** on the first screen,
select two distinct basket games, and inspect supported steps and trade-offs. Bridge supports up to 2,000 total profiles when at most 250 carry recorded mechanics or themes. Dense catalogs beyond that feature budget explicitly abstain; the graph is not truncated. Bridge settings remain shareable.
Platform/co-op requirements and hidden-game exclusions also apply to routes.
In the real pilot, missing platform support is an **unknown positive receipt**,
not demonstrated incompatibility; unknown support remains ineligible for
Bridge endpoints/intermediates. Confirmed non-co-op remains an actual failure.
Bridge route semantics are versioned as `bridge-features-preview-4`; old
route-version links fail visibly rather than silently changing their paths.
Unsupported endpoints and absent routes are explained without relaxing a filter.
Graph cost is not a confidence score or evidence of real-player usefulness.

## Rebuild the historical 17-game pilot

The retained 17-game snapshot contains 12 Wikidata records and five Dreven
Games entries. It is **not** the current Pages catalog. To reproduce that
older artifact locally without changing the deployed site:

```sh
node scripts/build-demo.mjs _site-real --catalog examples/catalog.multistore.real.json
python3 scripts/pages-preflight.py _site-real
python3 -m http.server 8080 --directory _site-real
```

Use the current `npm run build` command below for the default 267-game input.
All snapshots retain their own catalog versions and provenance.

## Run and verify

Use Node.js 22. There are no npm dependencies or API keys.

```sh
npm test
npm run validate:catalog
npm run benchmark
node scripts/run-bridge-preview.mjs
npm run build
python3 scripts/release-preflight.py _site
# Optional local hosting; this is not public deployment.
python3 -m http.server 8080 --directory _site
```

With this build configuration, `npm run build` selects the 267-game multistore snapshot. To recover a 264-game basket, build `node scripts/build-release.mjs _site-264 --candidate-264` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 260-game basket, build `node scripts/build-release.mjs _site-260 --candidate-260` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 256-game basket, build `node scripts/build-release.mjs _site-256 --candidate-256` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 252-game basket, build `node scripts/build-release.mjs _site-252 --candidate-252` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 249-game basket, build `node scripts/build-release.mjs _site-249 --candidate-249` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 246-game basket, build `node scripts/build-release.mjs _site-246 --candidate-246` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 241-game basket, build `node scripts/build-release.mjs _site-241 --candidate-241` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 235-game basket, build `node scripts/build-release.mjs _site-235 --candidate-235` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 225-game basket, build `node scripts/build-release.mjs _site-225 --candidate-225` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 223-game basket, build `node scripts/build-release.mjs _site-223 --candidate-223` and serve it over local HTTP. To recover a 221-game basket, build `node scripts/build-release.mjs _site-221 --candidate-221` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 220-game basket, build `node scripts/build-release.mjs _site-220 --candidate-220` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 218-game basket, build `node scripts/build-release.mjs _site-218 --candidate-218` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 216-game basket, build `node scripts/build-release.mjs _site-216 --candidate-216` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 214-game basket, build `node scripts/build-release.mjs _site-214 --candidate-214` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 213-game basket, build `node scripts/build-release.mjs _site-213 --candidate-213` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 212-game basket, build `node scripts/build-release.mjs _site-212 --candidate-212` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 210-game basket, build `node scripts/build-release.mjs _site-210 --candidate-210` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 209-game basket, build `node scripts/build-release.mjs _site-209 --candidate-209` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 208-game basket, build `node scripts/build-release.mjs _site-208 --candidate-208` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 207-game basket, build `node scripts/build-release.mjs _site-207 --candidate-207` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 206-game basket, build `node scripts/build-release.mjs _site-206 --candidate-206` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 204-game basket, build `node scripts/build-release.mjs _site-204 --candidate-204` and serve it over local HTTP; retain the original fragment and exported backup. To recover a 203-game basket, build `node scripts/build-release.mjs _site-203 --candidate-203` and serve it over local HTTP; retain the original fragment and exported backup. The 221 build rejects incompatible catalog versions visibly. Rebuild the historical 30-game full release with `node scripts/build-release.mjs _site-30 --candidate-30` and validate it with `python3 scripts/release-preflight.py _site-30 --candidate-30`. Historical links are not silently migrated. For a saved-basket library spanning catalog versions, retain the original exported JSON backup. Restore each basket on its matching version: build 35 with `node scripts/build-release.mjs _site-35 --candidate-35`, 51 with `node scripts/build-release.mjs _site-51 --candidate-51`, 54 with `node scripts/build-release.mjs _site-54 --candidate-54`, 58 with `node scripts/build-release.mjs _site-58 --candidate-58`, 62 with `node scripts/build-release.mjs _site-62 --candidate-62`, 66 with `node scripts/build-release.mjs _site-66 --candidate-66`, 70 with `node scripts/build-release.mjs _site-70 --candidate-70`, 74 with `node scripts/build-release.mjs _site-74 --candidate-74`, 78 with `node scripts/build-release.mjs _site-78 --candidate-78`, 84 with `node scripts/build-release.mjs _site-84 --candidate-84`, 87 with `node scripts/build-release.mjs _site-87 --candidate-87`, 90 with `node scripts/build-release.mjs _site-90 --candidate-90`, 95 with `node scripts/build-release.mjs _site-95 --candidate-95`, 101 with `node scripts/build-release.mjs _site-101 --candidate-101`, 104 with `node scripts/build-release.mjs _site-104 --candidate-104`, 107 with `node scripts/build-release.mjs _site-107 --candidate-107`, 110 with `node scripts/build-release.mjs _site-110 --candidate-110`, 112 with `node scripts/build-release.mjs _site-112 --candidate-112`, 115 with `node scripts/build-release.mjs _site-115 --candidate-115`, 116 with `node scripts/build-release.mjs _site-116 --candidate-116`, 119 with `node scripts/build-release.mjs _site-119 --candidate-119`, 121 with `node scripts/build-release.mjs _site-121 --candidate-121`, 122 with `node scripts/build-release.mjs _site-122 --candidate-122`, 125 with `node scripts/build-release.mjs _site-125 --candidate-125`, 127 with `node scripts/build-release.mjs _site-127 --candidate-127`, Cyrillic 127 with `node scripts/build-release.mjs _site-127-cyrillic --candidate-127-cyrillic`, 129 with `node scripts/build-release.mjs _site-129 --candidate-129`, 131 with `node scripts/build-release.mjs _site-131 --candidate-131`, 133 with `node scripts/build-release.mjs _site-133 --candidate-133`, 134 with `node scripts/build-release.mjs _site-134 --candidate-134`, 135 with `node scripts/build-release.mjs _site-135 --candidate-135`, 137 with `node scripts/build-release.mjs _site-137 --candidate-137`, 138 with `node scripts/build-release.mjs _site-138 --candidate-138`, 140 with `node scripts/build-release.mjs _site-140 --candidate-140`, 142 with `node scripts/build-release.mjs _site-142 --candidate-142`, 144 with `node scripts/build-release.mjs _site-144 --candidate-144`, 146 with `node scripts/build-release.mjs _site-146 --candidate-146`, 148 with `node scripts/build-release.mjs _site-148 --candidate-148`, 150 with `node scripts/build-release.mjs _site-150 --candidate-150`, 151 with `node scripts/build-release.mjs _site-151 --candidate-151`, 152 with `node scripts/build-release.mjs _site-152 --candidate-152`, 155 with `node scripts/build-release.mjs _site-155 --candidate-155`, 156 with `node scripts/build-release.mjs _site-156 --candidate-156`, 157 with `node scripts/build-release.mjs _site-157 --candidate-157`, 158 with `node scripts/build-release.mjs _site-158 --candidate-158`, 159 with `node scripts/build-release.mjs _site-159 --candidate-159`, 161 with `node scripts/build-release.mjs _site-161 --candidate-161`, 162 with `node scripts/build-release.mjs _site-162 --candidate-162`, 166 with `node scripts/build-release.mjs _site-166 --candidate-166`, 168 with `node scripts/build-release.mjs _site-168 --candidate-168`, 171 with `node scripts/build-release.mjs _site-171 --candidate-171`, 174 with `node scripts/build-release.mjs _site-174 --candidate-174`, 175 with `node scripts/build-release.mjs _site-175 --candidate-175`, 177 with `node scripts/build-release.mjs _site-177 --candidate-177`, 178 with `node scripts/build-release.mjs _site-178 --candidate-178`, 181 with `node scripts/build-release.mjs _site-181 --candidate-181`, or 182 with `node scripts/build-release.mjs _site-182 --candidate-182` and serve the build over local HTTP. The library is origin-scoped; use different paths on the same origin to retain the same local saves. Mixed-version backups are rejected atomically on import; retain the original and import version-specific copies without rewriting any stored share hash. The explicit 51 flag rebuilds the historical snapshot, not the current default. A 51-, 54-, 58-, 62-, 66-, 70-, 74-, 78-, 84-, 87-, 90-, 95-, 101-, 104-, 107-, 110-, 112-, 115-, 116-, 119-, 121-, 122-, 125-, either 127-, 129-, 131-, 133-, 134-, 135-, 137-, 138-, 140-, 142-, 144-, 146-, 148-, 150-, 151-, 152-, 155-, 156-, 157-, 158-, 159-, 161-, 162-, 166-, 168-, 171-, 174-, 175-, 177-, 178-, 181-, or 182-version URL will be rejected visibly on the 183 build: keep its original fragment and paste it unchanged after the matching locally served version URL. A local server has separate storage from public Pages; use the original exported backup to recover local saves. No historical hosted path is promised. The explicit `--candidate-54` flag rebuilds the historical 54 snapshot; `--candidate-58` rebuilds the historical 58 snapshot; `--candidate-62` rebuilds the historical 62 snapshot; `--candidate-66` rebuilds the historical 66 snapshot; `--candidate-70` rebuilds the historical 70 snapshot; `--candidate-74` rebuilds the historical 74 snapshot; `--candidate-78` rebuilds the historical 78 snapshot; `--candidate-84` rebuilds the historical 84 snapshot; `--candidate-87` rebuilds the historical 87 snapshot; `--candidate-90` rebuilds the historical 90 snapshot; `--candidate-95` rebuilds the historical 95 snapshot; `--candidate-101` rebuilds the historical 101 snapshot; `--candidate-104` rebuilds the historical 104 snapshot; `--candidate-107` rebuilds the historical 107 snapshot; `--candidate-110` rebuilds the historical 110 snapshot; `--candidate-112` rebuilds the historical 112 snapshot; `--candidate-115` rebuilds the historical 115 snapshot; `--candidate-116` rebuilds the historical 116 snapshot; `--candidate-119` rebuilds the historical 119 snapshot; `--candidate-121` rebuilds the historical 121 snapshot; `--candidate-122` rebuilds the historical 122 snapshot; `--candidate-125` rebuilds the historical 125 snapshot; `--candidate-127` rebuilds the previous 127-game snapshot; `--candidate-127-cyrillic` rebuilds the historical Cyrillic 127 snapshot; `--candidate-129` rebuilds the historical 129 snapshot; `--candidate-131` rebuilds the historical 131 snapshot; `--candidate-133` rebuilds the historical 133 snapshot; `--candidate-134` rebuilds the historical 134 snapshot; `--candidate-135` rebuilds the historical 135 snapshot; `--candidate-137` rebuilds the historical 137 snapshot; `--candidate-138` rebuilds the historical 138 snapshot; `--candidate-140` rebuilds the historical 140 snapshot; `--candidate-142` rebuilds the historical 142 snapshot; `--candidate-144` rebuilds the historical 144 snapshot; `--candidate-146` rebuilds the historical 146 snapshot; `--candidate-148` rebuilds the historical 148 snapshot; `--candidate-150` rebuilds the historical 150 snapshot; `--candidate-151` rebuilds the historical 151 snapshot; `--candidate-152` rebuilds the historical 152 snapshot; `--candidate-155` rebuilds the historical 155 snapshot; `--candidate-156` rebuilds the historical 156 snapshot; `--candidate-157` rebuilds the historical 157 snapshot; `--candidate-158` rebuilds the historical 158 snapshot; `--candidate-159` rebuilds the historical 159 snapshot; `--candidate-161` rebuilds the historical 161 snapshot; `--candidate-162` rebuilds the historical 162 snapshot; `--candidate-166` rebuilds the historical 166 snapshot; `--candidate-168` rebuilds the historical 168 snapshot; `--candidate-171` rebuilds the historical 171 snapshot; `--candidate-174` rebuilds the historical 174 snapshot; `--candidate-175` rebuilds the historical 175 snapshot; `--candidate-177` rebuilds the historical 177 snapshot; `--candidate-178` rebuilds the historical 178 snapshot; `--candidate-181` rebuilds the historical 181 snapshot; `--candidate-182` rebuilds the historical 182 snapshot; `--candidate-183` rebuilds the historical 183 snapshot; `--candidate-185` rebuilds the historical 185 snapshot; `--candidate-186` rebuilds the historical 186 snapshot; `--candidate-187` rebuilds the historical 187 snapshot; `--candidate-189` rebuilds the historical 189 snapshot; `--candidate-190` rebuilds the historical 190 snapshot; `--candidate-191` rebuilds the historical 191 snapshot; `--candidate-192` rebuilds the historical 192 snapshot; `--candidate-194` rebuilds the historical 194 snapshot; `--candidate-195` rebuilds the historical 195 snapshot; `--candidate-196` rebuilds the historical 196 snapshot; `--candidate-198` rebuilds the historical 198 snapshot; `--candidate-200` rebuilds the historical 200 snapshot; `--candidate-201` rebuilds the historical 201 snapshot; `--candidate-203` rebuilds the historical 203 snapshot; `--candidate-204` rebuilds the historical 204 snapshot; `--candidate-206` rebuilds the historical 206 snapshot; `--candidate-207` rebuilds the historical 207 snapshot; `--candidate-208` rebuilds the historical 208 snapshot; `--candidate-209` rebuilds the historical 209 snapshot; `--candidate-210` rebuilds the historical 210 snapshot; `--candidate-212` rebuilds the historical 212 snapshot; `--candidate-213` rebuilds the historical 213 snapshot; `--candidate-214` rebuilds the historical 214 snapshot; `--candidate-216` rebuilds the historical 216 snapshot; `--candidate-218` rebuilds the historical 218 snapshot; `--candidate-220` rebuilds the historical 220 snapshot; `--candidate-221` rebuilds the historical 221 snapshot; `--candidate-225` rebuilds the historical 225 snapshot; `--candidate-235` rebuilds the historical 235 snapshot; `--candidate-241` rebuilds the historical 241 snapshot; `--candidate-246` rebuilds the historical 246 snapshot; `--candidate-249` rebuilds the historical 249 snapshot; `--candidate-252` rebuilds the historical 252 snapshot; `--candidate-256` rebuilds the historical 256 snapshot; `--candidate-260` rebuilds the historical 260 snapshot; `--candidate-264` rebuilds the historical 264 snapshot; `--candidate-267` matches the current default. Baskets created on the earlier 127-game snapshot require the earlier flag despite the identical game count: build `node scripts/build-release.mjs _site-127 --candidate-127`, serve over local HTTP, and retain the original fragment and exported backup unchanged. To build
the fictional sample independently, invoke `node scripts/build-demo.mjs`
without a catalog argument. Older synthetic basket links are intentionally
rejected by the real snapshot's visible version check instead of silently
mixing catalogs.

Build the alternative synthetic snapshot:

```sh
node scripts/build-demo.mjs _site-pilot --catalog examples/catalog.alternative.synthetic.json
python3 scripts/pages-preflight.py _site-pilot
```

See [the snapshot adapter](docs/CATALOG_ADAPTER.md) for the exact data path, limits,
invalid-refresh recovery and fixture-to-player acceptance. Missing/invalid inputs
never fall back silently. Only publication-validated allowlisted fields are embedded;
the resulting immutable projection drives search, ranking and Bridge.

For machine-readable benchmark JSON without npm's command banner:

```sh
node scripts/run-ranking-benchmark.mjs examples/benchmark.synthetic.json > report.json
node scripts/validate-catalog.mjs path/to/catalog.json --publishable
```

See [the benchmark contract](docs/BENCHMARK.md) for shared eligibility/top-k and report
versions, and [the catalog contract](docs/CATALOG.md) for provenance and identity.

## Catalog and evidence boundaries

The public player method `feature-overlap-3` keeps the same genre-only fit
calculation but corrects required-platform **classification** in real snapshots.
A platform missing from a non-exhaustive source list is **uncertain**, never a
confirmed incompatibility or an eligible recommendation. Confirmed negative
co-op observations still exclude candidates. Fictional fixture platform lists
remain exhaustive for deterministic tests. The uncertainty/exclusion disclosure
labels each row independently, and older `feature-overlap-2` share links fail
visibly rather than silently replaying under revised hard-filter semantics.
This is not the source-backed weighted-tag recommender v2 (issue #76).

`src/catalog.js` validates schema/snapshot versions, source attribution, recorded
field rights, canonical game IDs, aliases, external-ID collisions and distinct
edition/DLC/remake relations. Unknown metadata is `null`; empty lists and `false`
co-op values are observations, not missing data. Arbitrary extras/artwork are omitted.
The alternate static builder accepts up to 8 MiB and 2,000 profiles. Bridge
retains its 250-feature-bearing-profile route limit within the 2,000-record
catalog bound; larger or denser builds explicitly abstain without truncation. These are engineering bounds, not a mobile latency
or 1,000-game real-release guarantee. The first two selected-snapshot records form the sample.

The selected public-build input retains the original 12 Wikidata CC0 items, seven
previously added Wikidata items and five owner-associated Dreven Games entries,
then appends six sourced Wikidata CC0 games; earlier snapshots remain immutable.
[Storefront receipts and limits](docs/STOREFRONTS.md) and the
[original Wikidata evidence](docs/REAL_PILOT.md) remain separate.
Descriptions, mechanics, co-op and artwork are **not inferred or copied**
from missing or unlicensed records. Field coverage and recommendation quality
remain limited; [#8](https://github.com/drevendev/Playmancer/issues/8) stays open
for source expansion and better evidence even after a verified real-catalog release.

`synthetic-demo-1` uses weighted Jaccard overlap on mechanics (70%) and themes (30%).
Less than 70% comparable evidence means uncertainty, not zero fit. Evidence coverage
is separate from fit; popularity, ratings and map coordinates are not ranking inputs.
These are fixture parameters, not validated real-player thresholds.

The current public player/share method is `feature-overlap-3`: the genre-only
fit calculation is unchanged, while unlisted platforms in real positive-only
source lists are now classified as unknown instead of disproven. Links from
`feature-overlap-1` and `feature-overlap-2` fail visibly rather than silently
upgrading. Starting a sample or empty basket is
explicit recovery. Changed catalog records require a new immutable snapshot ID.
Benchmark report versioning is separate from player shares.

## Browser acceptance and CI

For supported validated snapshots of **50 or more profiles served over HTTP(S)**, Bridge
calculates routes inside a **same-origin static Web Worker** built from the
same exact-rational source modules as the small preview. The publishable artifact
contains `index.html`, same-origin `player.css`, `bridge-worker.js`, a separate `observations.html`, and an empty `.nojekyll`. Changing an endpoint,
filter, exclusion or threshold cancels the previous worker; only the newest
result can update the visible explanation. The panel announces its busy state,
and calculation failures are visible instead of substituting a guessed route.
Small catalogs and non-HTTP/offline harnesses retain the synchronous route path;
browsers without Worker support also fall back to that path. This is a
responsiveness implementation, **not** a physical-device latency guarantee.
No new CDN, backend, external catalog request or tracking is introduced.

```sh
python3 -m pip install playwright==1.55.0
python3 -m playwright install chromium
python3 scripts/browser-smoke.py
python3 scripts/browser-bridge-acceptance.py
python3 scripts/browser-catalog-acceptance.py
# Separate required CI job: genuine loopback HTTP navigation in three engines.
python3 -m playwright install --with-deps chromium firefox webkit
python3 scripts/browser-http-acceptance.py
# Separate optional 1x/4x synthetic Chromium responsiveness evidence (also runs in CI).
python3 scripts/browser-bridge-performance.py
# Separate required CI check: real HTTP worker cancellation, routes and share replay.
python3 scripts/browser-bridge-worker-acceptance.py
```

The 1x/4x synthetic benchmark mounts HTML offline and therefore remains a
**synchronous route-algorithm baseline**, not a measurement of worker-enabled
HTTP input responsiveness. The separate local-HTTP Chromium test exercises a
real worker on 250 fictional profiles, rapid cancellation, recovery and a fresh
share-link navigation. Its saved handler duration is diagnostic, not an SLA.

`PLAYWRIGHT_CHROMIUM_EXECUTABLE` can select an installed Chromium. The harnesses test
actual built documents offline: basket actions, keyboard controls, filters, sharing,
Bridge routes/discovery, alternative snapshot identities, recovery, narrow reflow
and increased text size. PNG/JSON evidence is retained in `.test-artifacts/` and CI.
The alternative synthetic HTML is retained for inspection, not automatically deployed.

Full Node tests, catalog validation, deterministic benchmark/build, payload preflight,
existing offline Chromium checks and a separate loopback-HTTP Chromium/Firefox/WebKit
journey are required by Verify. The HTTP job serves the built static artifact through
a real local web server and checks desktop/mobile basket, keyboard weight edits, filters,
explanations, Bridge, exclusions, versioned sharing, fresh-page restoration and visible
invalid-link recovery; it retains baseline, 400%-root-font first-screen and Bridge screenshots (18 across all six engine/viewports) plus per-engine JSON. CI failures remain
failures (no skipped or substituted browser engines). Local HTTP is **not** public Pages
navigation, and automated DOM checks are **not** screen-reader/assistive-technology
certification. Issue #14 retains those unverified gates.

Bridge issue #15 has a separate synthetic latency job: deterministic 12/50/250-profile
dense/sparse/disconnected snapshots, seven non-cached route recomputations per case,
Chromium at 1x/4x emulated CPU, and retained per-case handler/timer-delay median/p95
plus 250-profile screenshots. Measurements are main-thread blocking proxies, not a
mobile SLA or user-input latency; no product speedup is claimed. See [Bridge evidence](docs/BRIDGE.md#synthetic-browser-responsiveness-evidence-issue-15-v1).

## Publication and contribution

The dependency-free production build emits a self-contained **static site**:
`index.html`, `player.css`, `bridge-worker.js`, `observations.html` and an empty
`.nojekyll`. A separate [observation explorer](docs/OBSERVATION_EXPLORER.md)
provides source links and partial-data comparisons, without altering the basket. Moving the stylesheet into
a same-origin asset restores HTML size headroom without remote requests; offline
`page.set_content` harnesses inline the exact built CSS, while HTTP and Pages
load the real asset. HTML includes publication revision and catalog metadata.
Invalid catalog or bundle inputs fail before replacing the last valid HTML.
Build success is not deployment evidence.

The Pages workflow deploys **reviewed master only** and fails explicitly if
Pages is disabled. Pages is currently enabled, but the workflow does not change
repository administration or weaken protection. On successful deployment, CI
checks the public index against the exact `playmancer-revision` master SHA
and tests the same-origin Bridge worker and hosted player flows.
The 30-game public pilot passed a dated [exact-revision Pages and hosted-player
checkpoint](https://github.com/drevendev/Playmancer/actions/runs/41209458813)
on 2026-10-31 at `318229a00b17556336f4437bc989fd7cb0df55b0`.
The earlier 17-game release passed [its own exact-revision
verification](https://github.com/drevendev/Playmancer/actions/runs/40540951449)
on 2026-10-27. These are historical evidence checkpoints, **not automatic proof
that the current live URL serves either SHA**. Always check the newest Pages run.
Automated root-font reflow checks are **not** real browser-zoom or audible
screen-reader acceptance; those remain tracked by
[issue #14](https://github.com/drevendev/Playmancer/issues/14).
[#7](https://github.com/drevendev/Playmancer/issues/7) is the closed deployment milestone.

Use focused PRs, preserve all regression tests and independently review a later exact
head before merge. The repository has no adopted code license; public visibility is
not an assertion of reuse rights. Full EndlessZen unattended conformance and human
usefulness remain unclaimed. See [the roadmap](docs/ROADMAP.md) and
[product epic #1](https://github.com/drevendev/Playmancer/issues/1) for remaining gates.
