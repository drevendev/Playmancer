import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot } from "../src/catalog.js";

const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");
const base = JSON.parse(read("catalog.multistore-110.real.json"));
const batch = JSON.parse(read("reviewed-mixed-batch-2026-12-02c.json"));

test("reviewed batch screens and reproduces the exact 112-profile candidate", () => {
  const report = screenReviewedBatch(base, batch);
  assert.equal(report.baseCount, 110);
  assert.equal(report.proposedCount, 112);
  assert.deepEqual(report.readyIndices, [0,1]);
  assert.ok(report.rows.every(row => row.status === "structurally-ready"));
  const result = appendReviewedMixedStore(base, batch);
  assert.equal(JSON.stringify(result, null, 2) + "\n", read("catalog.multistore-112.real.json"));
  assert.deepEqual(result.games.slice(0,110), validateCatalogSnapshot(base).games);
  assert.deepEqual(result.sources.slice(0,base.sources.length), base.sources);
  assert.equal(result.games.length,112);
  assert.equal(result.games.filter(g => g.kind === "game" && g.storeLinks.length).length,111);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store =>
    [store,result.games.filter(g=>g.storeLinks.some(s=>s.store===store)).length])),
    {steam:104,googleplay:21,itch:14});
  assert.deepEqual(result, appendReviewedMixedStore(base,{...batch,games:[...batch.games].reverse()}));
  for (const row of batch.games) {
    const game = result.games.find(g=>g.id==="wikidata:"+row.identity.id.toLowerCase());
    assert.equal(game.name,row.name);
    assert.deepEqual(game.storeLinks,row.stores.map(({store,url})=>({store,url})));
    for (const key of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[key],null);
    const source = result.sources.find(s=>s.id===game.sourceId);
    for(const url of [row.identity.reference,row.releaseEvidence,...row.stores.map(s=>s.url)]) assert.ok(source.attribution.includes(url));
    assert.deepEqual(source.rights.fields,["id","kind","name","sourceId","externalIds","storeLinks"]);
  }
  const replay = screenReviewedBatch(result,{...batch,snapshotId:"replay-112-regression"});
  assert.deepEqual(replay.readyIndices,[]);
  assert.equal(replay.proposedCount,112);
  assert.ok(replay.rows.every(row=>row.status==="blocked"));
  assert.throws(()=>appendReviewedMixedStore(result,{...batch,snapshotId:"replay-112-regression"}));
});

test("two standalone official destinations resolve to two distinct new base identities", () => {
  const result = appendReviewedMixedStore(base,batch);
  assert.deepEqual(result.games.slice(110).map(g=>g.id),["wikidata:q124485776","wikidata:q142313189"]);
  for(const row of batch.games) {
    const matches = result.games.filter(g=>g.storeLinks.some(s=>s.url===row.releaseEvidence));
    assert.deepEqual(matches.map(g=>g.id),["wikidata:"+row.identity.id.toLowerCase()]);
    assert.equal(matches[0].kind,"game");
    assert.equal(matches[0].parentId,null);
    assert.deepEqual(matches[0].aliases,[]);
  }
});
