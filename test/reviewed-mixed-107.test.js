import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");
const base = JSON.parse(read("catalog.multistore-104.real.json"));
const batch = JSON.parse(read("reviewed-mixed-batch-2026-12-02a.json"));

test("three reviewed releases screen and import into the exact 107-profile candidate", () => {
  const report = screenReviewedBatch(base, batch);
  assert.equal(report.baseCount, 104);
  assert.equal(report.proposedCount, 107);
  assert.deepEqual(report.readyIndices, [0,1,2]);
  assert.ok(report.rows.every(row => row.status === "structurally-ready"));
  const result = appendReviewedMixedStore(base, batch);
  assert.equal(JSON.stringify(result, null, 2) + "\n", read("catalog.multistore-107.real.json"));
  assert.deepEqual(result.games.slice(0,104), validateCatalogSnapshot(base).games);
  assert.deepEqual(result.sources.slice(0,base.sources.length), base.sources);
  assert.equal(result.games.length,107);
  assert.equal(result.games.filter(g => g.kind === "game" && g.storeLinks.length).length,106);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store =>
    [store,result.games.filter(g=>g.storeLinks.some(s=>s.store===store)).length])),
    {steam:99,googleplay:20,itch:14});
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
  const replay = screenReviewedBatch(result,{...batch,snapshotId:"replay-107-regression"});
  assert.deepEqual(replay.readyIndices,[]);
  assert.equal(replay.proposedCount,107);
  assert.ok(replay.rows.every(row=>row.status==="blocked"));
  assert.throws(()=>appendReviewedMixedStore(result,{...batch,snapshotId:"replay-107-regression"}));
});

test("six official destinations resolve to three stable base identities; unreleased alternate stays absent", () => {
  const result = appendReviewedMixedStore(base,batch);
  const additions = result.games.slice(104);
  assert.equal(additions.flatMap(g=>g.storeLinks).length,6);
  for(const row of batch.games) {
    for(const store of row.stores) {
      const matches = result.games.filter(g=>g.storeLinks.some(s=>s.url===store.url));
      assert.deepEqual(matches.map(g=>g.id),["wikidata:"+row.identity.id.toLowerCase()]);
    }
  }
  const factory = additions.find(g=>g.id==="wikidata:q109647700");
  assert.deepEqual(factory.storeLinks,[{store:"steam",url:"https://store.steampowered.com/app/860890"}]);
  assert.ok(additions.every(g=>g.aliases.length===0));
});
