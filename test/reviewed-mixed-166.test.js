import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("166 candidate appends four distinct base games without altering historical records", () => {
  const base = JSON.parse(read("catalog.multistore-162.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-166-2026-12-13.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base, batch);
  const report = screenReviewedBatch(base, batch);
  assert.deepEqual(report.readyIndices, [0,1,2,3]);
  assert.equal(report.proposedCount, 166);
  assert.equal(JSON.stringify(base), before);
  assert.equal(JSON.stringify(next, null, 2) + "\n", read("catalog.multistore-166.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next, {requirePublishable:true}), next);
  assert.deepEqual(next.games.slice(0,162), base.games);
  assert.deepEqual(next.sources.slice(0,119), base.sources);
  assert.equal(next.sources.length,123);
  assert.equal(next.games.length,166);
  assert.equal(new Set(next.games.map(g=>g.id)).size,166);
  assert.equal(next.games.filter(g=>g.kind==="game" && g.storeLinks.length).length,165);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,214);
  assert.equal(new Set(links.map(s=>s.url)).size,214);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store=>[store,links.filter(s=>s.store===store).length])),{steam:158,googleplay:30,itch:26});
  const expected=[
    ["wikidata:q19824691","Hand of Fate","Q19824691","266510",[]],
    ["wikidata:q52521135","Tropico 6","Q52521135","492720",[]],
    ["wikidata:q71457380","Thea: The Awakening","Q71457380","378720",[]],
    ["wikidata:q839088","Empire: Total War","Q839088","10500",["Total War: EMPIRE – Definitive Edition"]]
  ];
  assert.deepEqual(next.games.slice(-4).map(g=>g.id),expected.map(row=>row[0]));
  for(const [key,name,qid,app,aliases] of expected){
    const game=next.games.find(g=>g.id===key);
    assert.equal(resolveCatalogIdentity(base,key),null);
    assert.equal(resolveCatalogIdentity(next,key),key);
    assert.equal(game.name,name);
    assert.equal(game.kind,"game");
    assert.equal(game.parentId,null);
    assert.deepEqual(game.aliases,aliases);
    assert.deepEqual(game.externalIds,[{provider:"wikidata",id:qid},{provider:"steam",id:app}]);
    assert.deepEqual(game.storeLinks,[{store:"steam",url:"https://store.steampowered.com/app/"+app}]);
    for(const field of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[field],null);
  }
  assert.equal(resolveCatalogIdentity(next,"Total War: EMPIRE – Definitive Edition"),"wikidata:q839088");
  assert.notEqual(next.games.find(g=>g.name==="Thea 2: The Shattering").id,"wikidata:q71457380");
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-166"}));
  const conflict={...batch,games:[batch.games[0],batch.games[0]]};
  assert.throws(()=>appendReviewedMixedStore(base,conflict));
  assert.deepEqual(screenReviewedBatch(base,conflict).readyIndices,[]);
  const bundle=structuredClone(batch);
  bundle.games[0].stores[0].url="https://store.steampowered.com/bundle/12345/";
  assert.throws(()=>appendReviewedMixedStore(base,bundle));
});
