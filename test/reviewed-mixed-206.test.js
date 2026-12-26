import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("206 candidate adds two distinct Supergiant base games across Steam and itch", () => {
  const base = JSON.parse(read("catalog.multistore-204.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-206-2026-12-26.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base, batch);
  const report = screenReviewedBatch(base, batch);
  assert.deepEqual(report.readyIndices, [0, 1]);
  assert.equal(report.proposedCount, 206);
  assert.equal(JSON.stringify(base), before);
  assert.equal(JSON.stringify(next, null, 2) + "\n", read("catalog.multistore-206.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next, {requirePublishable:true}), next);
  assert.deepEqual(next.games.slice(0, 204), base.games);
  assert.deepEqual(next.sources.slice(0, 161), base.sources);
  assert.equal(next.games.length, 206);
  assert.equal(next.sources.length, 163);
  assert.equal(new Set(next.games.map(g => g.id)).size, 206);
  assert.equal(next.games.filter(g => g.kind === "game" && g.storeLinks.length).length, 205);
  const links = next.games.flatMap(g => g.storeLinks);
  assert.equal(links.length, 269);
  assert.equal(new Set(links.map(l => l.url)).size, 269);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(s => [s,links.filter(l => l.store === s).length])), {steam:198,googleplay:38,itch:33});
  const expected = [
    ["wikidata:q810662", "Bastion", "Q810662", "107100", "supergiant-games.itch.io/bastion"],
    ["wikidata:q13417084", "Transistor", "Q13417084", "237930", "supergiant-games.itch.io/transistor"]
  ];
  for (const [id,name,qid,steam,itch] of expected) {
    assert.equal(resolveCatalogIdentity(base,id), null);
    assert.equal(resolveCatalogIdentity(next,id), id);
    const g = next.games.find(g => g.id === id);
    assert.equal(g.name,name);
    assert.equal(g.kind,"game");
    assert.equal(g.parentId,null);
    assert.deepEqual(g.externalIds,[{provider:"wikidata",id:qid},{provider:"itch",id:itch},{provider:"steam",id:steam}]);
    for (const url of ["https://"+itch,"https://store.steampowered.com/app/"+steam]) {
      assert.deepEqual(next.games.filter(row => row.storeLinks.some(l => l.url === url)).map(row => row.id),[id]);
    }
    for (const field of ["description","mechanics","themes","platforms","coop"]) assert.equal(g[field],null);
  }
  assert.throws(() => appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-206"}));
  const conflict = {...batch,games:[batch.games[0],batch.games[0]]};
  assert.throws(() => appendReviewedMixedStore(base,conflict));
  assert.deepEqual(screenReviewedBatch(base,conflict).readyIndices,[]);
  const wrong = JSON.parse(JSON.stringify(batch));
  wrong.games[0].stores[1].url = "https://store.steampowered.com/bundle/107100";
  assert.throws(() => appendReviewedMixedStore(base,wrong));
  assert.deepEqual(screenReviewedBatch(base,wrong).readyIndices,[1]);
});
