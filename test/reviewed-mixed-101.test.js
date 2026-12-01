import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");
const base = JSON.parse(read("catalog.multistore-95.real.json"));
const batch = JSON.parse(read("reviewed-mixed-batch-2026-12-01b.json"));

test("six reviewed releases screen and import into the exact 101-profile candidate", () => {
  const report = screenReviewedBatch(base, batch);
  assert.equal(report.baseCount, 95);
  assert.equal(report.proposedCount, 101);
  assert.deepEqual(report.readyIndices, [0,1,2,3,4,5]);
  assert.ok(report.rows.every(row => row.status === "structurally-ready"));
  const result = appendReviewedMixedStore(base, batch);
  assert.equal(JSON.stringify(result, null, 2) + "\n", read("catalog.multistore-101.real.json"));
  assert.deepEqual(result.games.slice(0,95), validateCatalogSnapshot(base).games);
  assert.deepEqual(result.sources.slice(0,base.sources.length), base.sources);
  assert.equal(result.games.length,101);
  assert.equal(result.games.filter(g => g.kind === "game" && g.storeLinks.length).length,100);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store =>
    [store,result.games.filter(g=>g.storeLinks.some(s=>s.store===store)).length])),
    {steam:93,googleplay:19,itch:12});
  assert.deepEqual(result, appendReviewedMixedStore(base,{...batch,games:[...batch.games].reverse()}));
  for (const row of batch.games) {
    const game = result.games.find(g=>g.id==="wikidata:"+row.identity.id.toLowerCase());
    assert.equal(game.name,row.name);
    assert.deepEqual(game.storeLinks,[...row.stores].sort((a,b)=>a.store < b.store ? -1 : 1).map(({store,url})=>({store,url})));
    for (const key of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[key],null);
    const source = result.sources.find(s=>s.id===game.sourceId);
    for(const url of [row.identity.reference,row.releaseEvidence,...row.stores.map(s=>s.url)]) assert.ok(source.attribution.includes(url));
    assert.ok(!source.rights.fields.includes("themes"));
  }
  const replay = screenReviewedBatch(result,{...batch,snapshotId:"replay-101-regression"});
  assert.deepEqual(replay.readyIndices,[]);
  assert.equal(replay.proposedCount,101);
  assert.ok(replay.rows.every(row=>row.status==="blocked"));
  assert.throws(()=>appendReviewedMixedStore(result,{...batch,snapshotId:"replay-101-regression"}));
});
