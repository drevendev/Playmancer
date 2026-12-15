import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("171 candidate preserves all prior identities and appends three standalone games", () => {
  const base = JSON.parse(read("catalog.multistore-168.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-171-2026-12-15.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base, batch);
  const report = screenReviewedBatch(base, batch);
  assert.deepEqual(report.readyIndices, [0,1,2]);
  assert.equal(report.proposedCount, 171);
  assert.equal(JSON.stringify(base), before);
  assert.equal(JSON.stringify(next, null, 2) + "\n", read("catalog.multistore-171.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next, {requirePublishable:true}), next);
  assert.deepEqual(next.games.slice(0,168), base.games);
  assert.deepEqual(next.sources.slice(0,125), base.sources);
  assert.equal(next.sources.length,128);
  assert.equal(next.games.length,171);
  assert.equal(new Set(next.games.map(g=>g.id)).size,171);
  assert.equal(next.games.filter(g=>g.kind==="game" && g.storeLinks.length).length,170);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,219);
  assert.equal(new Set(links.map(s=>s.url)).size,219);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store=>[store,links.filter(s=>s.store===store).length])),{steam:163,googleplay:30,itch:26});
  const expected=[
    ["wikidata:q112171143","Amazing Cultivation Simulator","Q112171143","955900"],
    ["wikidata:q113842806","Potionomics","Q113842806","1874490"],
    ["wikidata:q22947371","Punch Club","Q22947371","394310"]
  ];
  assert.deepEqual(next.games.slice(-3).map(g=>g.id),expected.map(row=>row[0]));
  for(const [key,name,qid,app] of expected){
    const game=next.games.find(g=>g.id===key);
    assert.equal(resolveCatalogIdentity(base,key),null);
    assert.equal(resolveCatalogIdentity(next,key),key);
    assert.equal(game.name,name);
    assert.equal(game.kind,"game");
    assert.equal(game.parentId,null);
    assert.deepEqual(game.aliases,[]);
    assert.deepEqual(game.externalIds,[{provider:"wikidata",id:qid},{provider:"steam",id:app}]);
    assert.deepEqual(game.storeLinks,[{store:"steam",url:"https://store.steampowered.com/app/"+app}]);
    for(const field of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[field],null);
  }
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-171"}));
  const conflict={...batch,games:[batch.games[0],batch.games[0]]};
  assert.throws(()=>appendReviewedMixedStore(base,conflict));
  assert.deepEqual(screenReviewedBatch(base,conflict).readyIndices,[]);
  const bundle=structuredClone(batch);
  bundle.games[0].stores[0].url="https://store.steampowered.com/bundle/12345/";
  assert.throws(()=>appendReviewedMixedStore(base,bundle));
});
