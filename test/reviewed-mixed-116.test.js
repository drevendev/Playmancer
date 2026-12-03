import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot } from "../src/catalog.js";

const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");
const base = JSON.parse(read("catalog.multistore-115.real.json"));
const batch = JSON.parse(read("reviewed-mixed-batch-2026-12-03b.json"));

test("reviewed mixed-store intake reproduces the exact 116-profile snapshot", () => {
  const report = screenReviewedBatch(base, batch);
  assert.equal(report.baseCount, 115);
  assert.equal(report.proposedCount, 116);
  assert.deepEqual(report.readyIndices, [0]);
  assert.equal(report.rows[0].status, "structurally-ready");
  const result = appendReviewedMixedStore(base, batch);
  assert.equal(JSON.stringify(result, null, 2) + "\n", read("catalog.multistore-116.real.json"));
  assert.deepEqual(result.games.slice(0,115), validateCatalogSnapshot(base).games);
  assert.deepEqual(result.sources.slice(0,base.sources.length), base.sources);
  assert.equal(result.games.length,116);
  assert.equal(result.games.filter(g => g.kind === "game" && g.storeLinks.length).length,115);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store =>
    [store,result.games.filter(g=>g.storeLinks.some(s=>s.store===store)).length])),
    {steam:108,googleplay:22,itch:17});
  const row = batch.games[0];
  const game = result.games.at(-1);
  assert.equal(game.id,"wikidata:q135075635");
  assert.equal(game.name,"Everything is Crab");
  assert.equal(game.kind,"game");
  assert.equal(game.parentId,null);
  assert.deepEqual(game.aliases,[]);
  assert.deepEqual(game.storeLinks,row.stores.map(({store,url})=>({store,url})));
  assert.deepEqual(game.externalIds,[{provider:"wikidata",id:"Q135075635"},{provider:"googleplay",id:"com.SecretModeLimited.EverythingisCrab"},{provider:"steam",id:"3526710"}]);
  for(const key of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[key],null);
  const source = result.sources.find(s=>s.id===game.sourceId);
  for(const url of [row.identity.reference,row.releaseEvidence,...row.stores.map(s=>s.url)]) assert.ok(source.attribution.includes(url));
  assert.deepEqual(source.rights.fields,["id","kind","name","sourceId","externalIds","storeLinks"]);
  for(const store of row.stores) assert.deepEqual(result.games.filter(g=>g.storeLinks.some(s=>s.url===store.url)).map(g=>g.id),[game.id]);
  const replay = {...batch,snapshotId:"replay-116-regression"};
  const repeat = screenReviewedBatch(result,replay);
  assert.deepEqual(repeat.readyIndices,[]);
  assert.equal(repeat.proposedCount,116);
  assert.equal(repeat.rows[0].status,"blocked");
  assert.throws(()=>appendReviewedMixedStore(result,replay));
});
