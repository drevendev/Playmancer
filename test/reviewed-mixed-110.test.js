import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot } from "../src/catalog.js";

const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");
const base = JSON.parse(read("catalog.multistore-107.real.json"));
const batch = JSON.parse(read("reviewed-mixed-batch-2026-12-02b.json"));

test("reviewed batch screens and reproduces the exact 110-profile candidate", () => {
  const report = screenReviewedBatch(base, batch);
  assert.equal(report.baseCount, 107);
  assert.equal(report.proposedCount, 110);
  assert.deepEqual(report.readyIndices, [0,1,2]);
  assert.ok(report.rows.every(row => row.status === "structurally-ready"));
  const result = appendReviewedMixedStore(base, batch);
  assert.equal(JSON.stringify(result, null, 2) + "\n", read("catalog.multistore-110.real.json"));
  assert.deepEqual(result.games.slice(0,107), validateCatalogSnapshot(base).games);
  assert.deepEqual(result.sources.slice(0,base.sources.length), base.sources);
  assert.equal(result.games.length,110);
  assert.equal(result.games.filter(g => g.kind === "game" && g.storeLinks.length).length,109);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store =>
    [store,result.games.filter(g=>g.storeLinks.some(s=>s.store===store)).length])),
    {steam:102,googleplay:21,itch:14});
  assert.deepEqual(result, appendReviewedMixedStore(base,{...batch,games:[...batch.games].reverse()}));
  for (const row of batch.games) {
    const game = result.games.find(g=>g.id==="wikidata:"+row.identity.id.toLowerCase());
    assert.equal(game.name,row.name);
    assert.deepEqual(game.storeLinks,[...row.stores].sort((a,b)=>a.store < b.store ? -1 : 1).map(({store,url})=>({store,url})));
    for (const key of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[key],null);
    const source = result.sources.find(s=>s.id===game.sourceId);
    for(const url of [row.identity.reference,row.releaseEvidence,...row.stores.map(s=>s.url)]) assert.ok(source.attribution.includes(url));
    assert.deepEqual(source.rights.fields,["id","kind","name","sourceId","externalIds","storeLinks"]);
  }
  const replay = screenReviewedBatch(result,{...batch,snapshotId:"replay-110-regression"});
  assert.deepEqual(replay.readyIndices,[]);
  assert.equal(replay.proposedCount,110);
  assert.ok(replay.rows.every(row=>row.status==="blocked"));
  assert.throws(()=>appendReviewedMixedStore(result,{...batch,snapshotId:"replay-110-regression"}));
});

test("four storefront destinations map to three new base identities, not alternate editions", () => {
  const result = appendReviewedMixedStore(base,batch);
  assert.equal(result.games.slice(107).flatMap(g=>g.storeLinks).length,4);
  for(const row of batch.games) {
    for(const store of row.stores) {
      const matches = result.games.filter(g=>g.storeLinks.some(s=>s.url===store.url));
      assert.deepEqual(matches.map(g=>g.id),["wikidata:"+row.identity.id.toLowerCase()]);
    }
  }
  const gameDev = result.games.find(g=>g.id==="wikidata:q5519847");
  assert.equal(gameDev.storeLinks.length,2);
  assert.ok(!result.games.some(g=>g.storeLinks.some(s=>s.url.endsWith("gamedev3enL"))));
  assert.equal(result.games.find(g=>g.id==="wikidata:q13077230").name,"Game Dev Tycoon");
  assert.ok(!result.games.some(g=>g.externalIds.some(e=>e.provider==="steam" && e.id==="48700")));
  assert.ok(result.games.slice(107).every(g=>g.aliases.length===0 && g.parentId===null));
});
