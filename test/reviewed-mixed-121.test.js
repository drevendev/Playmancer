import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot } from "../src/catalog.js";

const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");
const base = JSON.parse(read("catalog.multistore-119.real.json"));
const batch = JSON.parse(read("reviewed-mixed-batch-2026-12-04.json"));

test("reviewed mixed-store intake reproduces the 121-profile candidate and preserves the 119 base", () => {
  const report = screenReviewedBatch(base, batch);
  assert.equal(report.baseCount, 119);
  assert.equal(report.proposedCount, 121);
  assert.deepEqual(report.readyIndices, [0,1]);
  assert.ok(report.rows.every(row => row.status === "structurally-ready"));
  const result = appendReviewedMixedStore(base, batch);
  assert.equal(JSON.stringify(result, null, 2) + "\n", read("catalog.multistore-121.real.json"));
  assert.deepEqual(result.games.slice(0,119), validateCatalogSnapshot(base).games);
  assert.deepEqual(result.sources.slice(0,base.sources.length), base.sources);
  assert.equal(result.games.length,121);
  assert.equal(result.games.filter(g => g.kind === "game" && g.storeLinks.length).length,120);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store =>
    [store,result.games.filter(g=>g.storeLinks.some(s=>s.store===store)).length])),
    {steam:113,googleplay:22,itch:18});
  const expected = [
    ["Q16273544","Everlasting Summer",[{store:"steam",id:"331470",url:"https://store.steampowered.com/app/331470"}]],
    ["Q21775720","Emily is Away",[{store:"itch",id:"kyleseeley23.itch.io/emilyisaway",url:"https://kyleseeley23.itch.io/emilyisaway"},{store:"steam",id:"417860",url:"https://store.steampowered.com/app/417860"}]]
  ];
  assert.deepEqual(result.games.slice(-2).map(g=>g.id), expected.map(([qid])=>"wikidata:"+qid.toLowerCase()));
  for (const [qid,name,stores] of expected) {
    const row = batch.games.find(r=>r.identity.id===qid);
    const game = result.games.find(g=>g.id==="wikidata:"+qid.toLowerCase());
    assert.equal(game.name,name);
    assert.equal(game.kind,"game");
    assert.equal(game.parentId,null);
    assert.deepEqual(game.aliases,[]);
    assert.deepEqual(game.storeLinks,stores.map(({store,url})=>({store,url})));
    assert.deepEqual(game.externalIds,[{provider:"wikidata",id:qid},...stores.map(({store,id})=>({provider:store,id}))]);
    for (const key of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[key],null);
    const source = result.sources.find(s=>s.id===game.sourceId);
    for (const link of [row.identity.reference,row.releaseEvidence,...stores.map(s=>s.url)]) assert.ok(source.attribution.includes(link));
    assert.deepEqual(source.rights.fields,["id","kind","name","sourceId","externalIds","storeLinks"]);
    for (const {url} of stores) assert.deepEqual(result.games.filter(g=>g.storeLinks.some(s=>s.url===url)).map(g=>g.id),[game.id]);
  }
  const replay = {...batch,snapshotId:"replay-121-regression"};
  const repeat = screenReviewedBatch(result,replay);
  assert.deepEqual(repeat.readyIndices,[]);
  assert.equal(repeat.proposedCount,121);
  assert.ok(repeat.rows.every(row=>row.status==="blocked"));
  assert.throws(()=>appendReviewedMixedStore(result,replay));
});
