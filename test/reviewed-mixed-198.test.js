import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("198 candidate keeps Democracy 3 and its standalone Africa spin-off distinct", () => {
  const base = JSON.parse(read("catalog.multistore-196.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-198-2026-12-23.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base,batch);
  const report = screenReviewedBatch(base,batch);
  assert.deepEqual(report.readyIndices,[0,1]);
  assert.equal(report.proposedCount,198);
  assert.equal(JSON.stringify(base),before);
  assert.equal(JSON.stringify(next,null,2)+"\n",read("catalog.multistore-198.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next,{requirePublishable:true}),next);
  assert.deepEqual(next.games.slice(0,196),base.games);
  assert.deepEqual(next.sources.slice(0,153),base.sources);
  assert.equal(next.games.length,198);
  assert.equal(next.sources.length,155);
  assert.equal(new Set(next.games.map(g=>g.id)).size,198);
  assert.equal(next.games.filter(g=>g.kind==="game" && g.storeLinks.length).length,197);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,257);
  assert.equal(new Set(links.map(l=>l.url)).size,257);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(s=>[s,links.filter(l=>l.store===s).length])),{steam:190,googleplay:38,itch:29});
  for (const [id,name,app,aliases] of [
    ["wikidata:q16539492","Democracy 3","245470",[]],
    ["wikidata:q60616813","Democracy 3: Africa","427470",["Democracy 3 Africa"]]
  ]) {
    assert.equal(resolveCatalogIdentity(base,id),null);
    assert.equal(resolveCatalogIdentity(next,id),id);
    const g=next.games.find(g=>g.id===id);
    assert.equal(g.name,name);
    assert.equal(g.kind,"game");
    assert.equal(g.parentId,null);
    assert.deepEqual(g.aliases,aliases);
    assert.deepEqual(g.externalIds,[{provider:"wikidata",id:id.slice(9).toUpperCase()},{provider:"steam",id:app}]);
    const url="https://store.steampowered.com/app/"+app;
    assert.deepEqual(g.storeLinks,[{store:"steam",url}]);
    assert.deepEqual(next.games.filter(g=>g.storeLinks.some(l=>l.url===url)).map(g=>g.id),[id]);
    for (const field of ["description","mechanics","themes","platforms","coop"]) assert.equal(g[field],null);
  }
  assert.equal(resolveCatalogIdentity(next,"Democracy 3 Africa"),"wikidata:q60616813");
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-198"}));
  const conflict={...batch,games:[batch.games[0],batch.games[0]]};
  assert.throws(()=>appendReviewedMixedStore(base,conflict));
  assert.deepEqual(screenReviewedBatch(base,conflict).readyIndices,[]);
  const wrong=JSON.parse(JSON.stringify(batch));
  wrong.games[0].stores[0].url="https://store.steampowered.com/bundle/245470";
  assert.throws(()=>appendReviewedMixedStore(base,wrong));
  assert.deepEqual(screenReviewedBatch(base,wrong).readyIndices,[1]);
});
