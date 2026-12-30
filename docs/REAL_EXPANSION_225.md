# Dreven Games on itch.io

Reviewed on December 30, 2026 for [catalog expansion #268](https://github.com/drevendev/Playmancer/issues/268).

Choose **Browse games**, then **Browse Dreven Games** and select **itch.io** under **Browse by store**. With an empty basket, all seven games appear together. The all-store view also includes Circlanoid from Google Play. A title already in your basket stays there and is omitted from the list of games you can add.

The [creator profile](https://itch.io/profile/drevengames) includes DevMatch even though the [custom storefront](https://drevengames.itch.io/) omits it. The publisher's own HTML5 pages confirm both December releases.

| Game | First published on itch.io | Recorded genre evidence | Recorded platform |
| --- | --- | --- | --- |
| [Rogue Snake](https://drevengames.itch.io/rogue-snake) | December 18, 2026 | Action and Roguelite map to `action game` and `roguelite` | Browser |
| [Christmas Stampedeer](https://drevengames.itch.io/christmas-stampedeer) | December 21, 2026 | Simulation and Management map to `simulation video game` and `construction and management simulation` | Browser |

The earlier releases are [Idle Fantasy Shop](https://drevengames.itch.io/idle-fantasy-shop), [Shadow Runner](https://drevengames.itch.io/shadow-runner), [Hunter Adventure](https://drevengames.itch.io/hunter-adventure), [DevMatch](https://drevengames.itch.io/devmatch) and [Bellbloom](https://drevengames.itch.io/bellbloom). See the [original storefront records](STOREFRONTS.md) and [Bellbloom review](REAL_EXPANSION_31.md).

## Publication and ranking

The publisher authorized inclusion of its games. Each new record uses a stable `dreven:` ID, a publisher-qualified itch.io ID, and a separate source that permits only identity, title, normalized genre, platform and store fields. Browser support means the listing specifies HTML5. Co-op and mechanics remain unknown. The catalog contains no copied descriptions, artwork, ratings or prices. Creator association is used for discovery and disclosure only. Both releases use the same genre comparison as other games.

[Snapshot 225](../examples/catalog.multistore-225.real.json) preserves all 223 prior games and 180 prior sources. It has 224 linked games and 290 destinations across Steam (215), Google Play (38) and itch.io (37). The [Gameplay Facts file](../examples/semantic-tags-reviewed-30.catalog225.v1.json) keeps the 122 observations across 30 profiles unchanged. Both new games have unknown coverage in that separate inventory.

## Verification

```sh
node scripts/validate-catalog.mjs examples/catalog.multistore-225.real.json --publishable
node --test test/release-candidate-225.test.js test/catalog-receipt-history.test.js
npm run build
python3 scripts/release-preflight.py _site
python3 scripts/browser-mixed-225-acceptance.py
```

The browser check exercises both 390 px and 1280 px viewports. It also checks the previous release separately. To restore a link created with 223 games, run `node scripts/build-release.mjs _site-223 --candidate-223` and serve that directory over local HTTP.
