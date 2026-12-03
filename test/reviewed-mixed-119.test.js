import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot } from "../src/catalog.js";

const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");
const base = JSON.parse(read("catalog.multistore-116.real.json"));
const batch = JSON.parse(read("reviewed-mixed-batch-2026-12-03c.json"));

test("reviewed Steam intake reproduces the exact 119-profile snapshot without altering previous records", () => {
  const report = screenReviewedBatch(base, batch);
  assert.equal(report.baseCount, 116);
  assert.equal(report.proposedCount, 119);
  assert.deepEqual(report.readyIndices, [0,1,2]);
  assert.ok(report.rows.every(row => row.status === "structurally-ready"));
  const result = appendReviewedMixedStore(base, batch);
  assert.equal(JSON.stringify(result, null, 2) + "\n", read("catalog.multistore-119.real.json"));
  assert.deepEqual(result.games.slice(0,116), validateCatalogSnapshot(base).games);
  assert.deepEqual(result.sources.slice(0,base.sources.length), base.sources);
  assert.equal(result.games.length,119);
  assert.equal(result.games.filter(g => g.kind === "game" && g.storeLinks.length).length,118);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store =>
    [store,result.games.filter(g=>g.storeLinks.some(s=>s.store===store)).length])),
    {steam:111,googleplay:22,itch:17});
  const expected = [["Q106804267","Secret Government","946990"],["Q107718792","Hammerting","760650"],["Q22019736","Randal's Monday","314810"]];
  assert.deepEqual(result.games.slice(-3).map(g=>g.id), expected.map(([id])=>"wikidata:"+id.toLowerCase()));
  for (const [qid,name,steam] of expected) {
    const row = batch.games.find(r=>r.identity.id===qid);
    const game = result.games.find(g=>g.id==="wikidata:"+qid.toLowerCase());
    const url = "https://store.steampowered.com/app/"+steam;
    assert.equal(game.name,name);
    assert.equal(game.kind,"game");
    assert.equal(game.parentId,null);
    assert.deepEqual(game.aliases,[]);
    assert.deepEqual(game.storeLinks,[{store:"steam",url}]);
    assert.deepEqual(game.externalIds,[{provider:"wikidata",id:qid},{provider:"steam",id:steam}]);
    for (const key of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[key],null);
    const source = result.sources.find(s=>s.id===game.sourceId);
    for (const link of [row.identity.reference,row.releaseEvidence,url]) assert.ok(source.attribution.includes(link));
    assert.deepEqual(source.rights.fields,["id","kind","name","sourceId","externalIds","storeLinks"]);
    assert.deepEqual(result.games.filter(g=>g.storeLinks.some(s=>s.url===url)).map(g=>g.id),[game.id]);
  }
  const replay = {...batch,snapshotId:"replay-119-regression"};
  const repeat = screenReviewedBatch(result,replay);
  assert.deepEqual(repeat.readyIndices,[]);
  assert.equal(repeat.proposedCount,119);
  assert.ok(repeat.rows.every(row=>row.status==="blocked"));
  assert.throws(()=>appendReviewedMixedStore(result,replay));
});
