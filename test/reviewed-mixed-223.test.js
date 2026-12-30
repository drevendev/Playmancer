import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("223 candidate adds two independently released adventures without rewriting history", () => {
  const base = JSON.parse(read("catalog.multistore-221.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-223-2026-12-30.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base, batch);
  const report = screenReviewedBatch(base, batch);
  assert.deepEqual(report.readyIndices, [0, 1]);
  assert.equal(report.proposedCount, 223);
  assert.equal(JSON.stringify(base), before);
  assert.equal(JSON.stringify(next, null, 2) + "\n", read("catalog.multistore-223.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next, {requirePublishable:true}), next);
  assert.deepEqual(next.games.slice(0,221), base.games);
  assert.deepEqual(next.sources.slice(0,178), base.sources);
  assert.equal(next.games.length, 223);
  assert.equal(next.sources.length, 180);
  assert.equal(new Set(next.games.map(g => g.id)).size, 223);
  assert.equal(next.games.filter(g => g.kind === "game" && g.storeLinks.length).length, 222);
  const links = next.games.flatMap(g => g.storeLinks);
  assert.equal(links.length, 288);
  assert.equal(new Set(links.map(l => l.url)).size, 288);
  assert.deepEqual(["steam", "googleplay", "itch"].map(s => links.filter(l => l.store === s).length), [215,38,35]);
  const entrants = [
    ["Q104522019", "Happy Game", "1206060"],
    ["Q104529092", "Alba: A Wildlife Adventure", "1337010"]
  ];
  for (const [qid, name, app] of entrants) {
    const id = "wikidata:" + qid.toLowerCase();
    const url = "https://store.steampowered.com/app/" + app;
    assert.equal(resolveCatalogIdentity(base,id), null);
    assert.equal(resolveCatalogIdentity(next,id), id);
    const g = next.games.find(g => g.id === id);
    assert.equal(g.name, name);
    assert.equal(g.kind, "game");
    assert.deepEqual(g.externalIds, [{provider:"wikidata",id:qid},{provider:"steam",id:app}]);
    assert.deepEqual(g.storeLinks, [{store:"steam",url}]);
    assert.deepEqual(next.games.filter(x => x.storeLinks.some(l => l.url === url)).map(x => x.id), [id]);
    for (const field of ["description","mechanics","themes","platforms","coop","parentId"]) assert.equal(g[field], null);
  }
  assert.throws(() => appendReviewedMixedStore(next, {...batch,snapshotId:"duplicate-candidate-223"}));
  for (const mutate of [
    b => b.games[0].stores[0].url = "https://store.steampowered.com/bundle/1206060",
    b => b.games[0].name = "Hades",
    b => {b.games[0].stores[0].id = "413150"; b.games[0].stores[0].url = "https://store.steampowered.com/app/413150";},
    b => b.games[0].identity.redirectQids = ["Q104529092"]
  ]) {
    const bad = JSON.parse(JSON.stringify(batch));
    mutate(bad);
    assert.throws(() => appendReviewedMixedStore(base,bad));
    assert.equal(screenReviewedBatch(base,bad).readyIndices.includes(0), false);
  }
});
