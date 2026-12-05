import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";

const read = file => readFileSync(new URL("../examples/" + file, import.meta.url), "utf8");
const base = JSON.parse(read("catalog.multistore-122.real.json"));
const batch = JSON.parse(read("reviewed-mixed-batch-125-2026-12-04.json"));
const [underRail, going, golf] = batch.games;
const former = {name:"Golf Club: Wasteland", reference:golf.identity.reference};
const aliasRow = (row, name) => ({...row, reviewedAliases:[{name,reference:row.identity.reference}]});
const candidate = games => ({...batch, snapshotId:"alias-receipt-regression", games});

test("legacy receipt bytes unchanged; a reviewed former title belongs to one game", () => {
  assert.equal(JSON.stringify(appendReviewedMixedStore(base,batch),null,2)+"\n",
    read("catalog.multistore-125.real.json"));
  const input = candidate([underRail,going,{...golf,reviewedAliases:[former]}]);
  const before = JSON.stringify([base,input]);
  const result = appendReviewedMixedStore(base,input);
  const game = result.games.find(g=>g.id==="wikidata:q97212081");
  assert.deepEqual(game.aliases,[former.name]);
  assert.equal(game.name,golf.name);
  assert.deepEqual(game.storeLinks,golf.stores.map(({store,url})=>({store,url})));
  assert.equal(result.games.length,125);
  assert.equal(result.games.filter(g=>g.storeLinks.length).length,124);
  const source = result.sources.find(s=>s.id===game.sourceId);
  assert.ok(source.rights.fields.includes("aliases"));
  assert.ok(source.attribution.includes('Reviewed alias: "Golf Club: Wasteland" — '+former.reference));
  assert.ok(!result.sources.find(s=>s.id===result.games.find(g=>g.name===going.name).sourceId).rights.fields.includes("aliases"));
  assert.deepEqual(screenReviewedBatch(base,input).readyIndices,[0,1,2]);
  assert.deepEqual(appendReviewedMixedStore(base,{...input,games:[...input.games].reverse()}),result);
  assert.equal(JSON.stringify([base,input]),before);
});

test("normalized title and alias collisions quarantine all conflicting candidate rows", () => {
  for (const [left,right] of [
    [aliasRow(golf,"Ｇｏｉｎｇ   Medieval"),going],
    [aliasRow(golf,"Shared Former Title"),aliasRow(going,"shared former title")]
  ]) {
    for (const games of [[left,right,underRail],[right,left,underRail]]) {
      const input = candidate(games);
      assert.throws(()=>appendReviewedMixedStore(base,input),/Ambiguous title or alias/);
      const report = screenReviewedBatch(base,input);
      assert.deepEqual(report.rows.map(row=>row.status),["conflict","conflict","structurally-ready"]);
      assert.deepEqual(report.readyIndices,[2]);
      assert.equal(report.proposedCount,123);
    }
  }
});

test("aliases require exact field-level receipt, unique normalized name and bounded list", () => {
  for (const reviewedAliases of [
    null, [], "former", Array(9).fill(former), Array(1),
    [{...former,privateNote:"not evidence"}],
    [{...former,reference:"https://example.com/unrelated"}],
    [{...former,name:"  padded "}],
    [{...former,name:"a".repeat(161)}],
    [{...former,name:"Bad\u0000Title"}],
    [{...former,name:golf.name.toUpperCase()}],
    [{...former,name:base.games[0].name}],
    [former,{...former,name:former.name.toUpperCase()}]
  ]) {
    const input = candidate([{...golf,reviewedAliases}]);
    assert.throws(()=>appendReviewedMixedStore(base,input));
    assert.deepEqual(screenReviewedBatch(base,input).readyIndices,[]);
  }
});

test("alias order does not change catalog bytes or receipt order", () => {
  // Hypothetical structural witness only; not a publishable source claim.
  const second = {name:"Another test title", reference:golf.releaseEvidence};
  const make = reviewedAliases => candidate([{...golf,reviewedAliases}]);
  assert.deepEqual(appendReviewedMixedStore(base,make([former,second])),
    appendReviewedMixedStore(base,make([second,former])));
});
