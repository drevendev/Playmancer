import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("155 candidate admits three distinct released strategy games without rewriting prior rows", () => {
  const base = JSON.parse(read("catalog.multistore-152.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-155-2026-12-11.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base, batch);
  const report = screenReviewedBatch(base, batch);
  assert.deepEqual(report.readyIndices,[0,1,2]);
  assert.equal(report.proposedCount,155);
  assert.equal(JSON.stringify(base),before);
  assert.equal(JSON.stringify(next,null,2)+"\n",read("catalog.multistore-155.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next,{requirePublishable:true}),next);
  assert.deepEqual(appendReviewedMixedStore(base,{...batch,games:[...batch.games].reverse()}),next);
  assert.deepEqual(next.games.slice(0,152),base.games);
  assert.deepEqual(next.sources.slice(0,109),base.sources);
  assert.equal(next.sources.length,112);
  assert.equal(next.games.length,155);
  assert.equal(new Set(next.games.map(g=>g.id)).size,155);
  assert.equal(next.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,154);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,202);
  assert.equal(new Set(links.map(s=>s.url)).size,202);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store=>[store,links.filter(s=>s.store===store).length])),{steam:147,googleplay:30,itch:25});
  const expected = [["Q24860679","Grand Ages: Medieval","310470"],["Q29888270","Urban Empire","352550"],["Q55080149","The Universim","352720"]];
  for (const [qid,name,id] of expected) {
    const key="wikidata:"+qid.toLowerCase();
    const game=next.games.find(g=>g.id===key);
    assert.equal(game.name,name);
    assert.deepEqual(game.externalIds,[{provider:"wikidata",id:qid},{provider:"steam",id}]);
    assert.deepEqual(game.storeLinks,[{store:"steam",url:"https://store.steampowered.com/app/"+id}]);
    assert.equal(resolveCatalogIdentity(base,key),null);
    assert.equal(resolveCatalogIdentity(next,key),key);
    for(const field of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[field],null);
  }
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-155"}));
  const conflict={...batch,games:[batch.games[0],batch.games[0]]};
  assert.throws(()=>appendReviewedMixedStore(base,conflict));
  assert.deepEqual(screenReviewedBatch(base,conflict).readyIndices,[]);
  const bundle=structuredClone(batch);
  bundle.games[0].stores[0].url="https://store.steampowered.com/bundle/12345/";
  assert.throws(()=>appendReviewedMixedStore(base,bundle));
});
