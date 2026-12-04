import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot } from "../src/catalog.js";

const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");
const base = JSON.parse(read("catalog.multistore-122.real.json"));
const batch = JSON.parse(read("reviewed-mixed-batch-125-2026-12-04.json"));

test("125-profile reviewed batch reproduces the immutable candidate and preserves prior evidence", () => {
  const priorBytes = JSON.stringify(base);
  const prior = validateCatalogSnapshot(base, {requirePublishable:true});
  const report = screenReviewedBatch(base, batch);
  assert.deepEqual(report.readyIndices,[0,1,2]);
  assert.equal(report.baseCount,122);
  assert.equal(report.proposedCount,125);
  const result = appendReviewedMixedStore(base,batch);
  assert.equal(JSON.stringify(result,null,2)+"\n",read("catalog.multistore-125.real.json"));
  assert.equal(JSON.stringify(base),priorBytes);
  assert.deepEqual(result.games.slice(0,122),prior.games);
  assert.deepEqual(result.sources.slice(0,77),prior.sources);
  assert.equal(result.sources.length,80);
  assert.equal(result.games.length,125);
  assert.equal(new Set(result.games.map(g=>g.id)).size,125);
  assert.equal(result.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,124);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store=>[store,
    result.games.filter(g=>g.storeLinks.some(s=>s.store===store)).length])),{steam:117,googleplay:23,itch:18});
  assert.equal(result.games.flatMap(g=>g.storeLinks).length,158);
  for(const row of batch.games){
    const game = result.games.find(g=>g.id==="wikidata:"+row.identity.id.toLowerCase());
    assert.equal(game.name,row.name);
    assert.equal(game.kind,"game");
    assert.equal(game.parentId,null);
    assert.deepEqual(game.externalIds,[{provider:"wikidata",id:row.identity.id},
      ...row.identity.redirectQids.map(id=>({provider:"wikidata",id})),
      ...row.stores.map(s=>({provider:s.store,id:s.id}))]);
    assert.deepEqual(game.storeLinks,row.stores.map(({store,url})=>({store,url})));
    for(const key of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[key],null);
    const source = result.sources.find(s=>s.id===game.sourceId);
    assert.ok(source.attribution.includes(row.releaseEvidence));
    assert.ok(source.attribution.includes(row.identity.reference));
    for(const {url} of game.storeLinks) assert.deepEqual(result.games.filter(g=>g.storeLinks.some(s=>s.url===url)).map(g=>g.id),[game.id]);
  }
  assert.equal(result.games.filter(g=>g.externalIds.some(e=>e.provider==="wikidata"&&e.id==="Q131428020")).length,1);
  assert.equal(result.games.filter(g=>[g.name,...g.aliases].some(n=>/^golf club:?\s*wasteland$/i.test(n))).length,0);
  assert.deepEqual(appendReviewedMixedStore(base,{...batch,games:[...batch.games].reverse()}),result);
  const replay = {...batch,snapshotId:"replay-125-regression"};
  assert.deepEqual(screenReviewedBatch(result,replay).readyIndices,[]);
  assert.throws(()=>appendReviewedMixedStore(result,replay));
});
