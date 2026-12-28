import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("212 candidate adds Civilization III and Half-Life without merging sequels", () => {
  const base = JSON.parse(read("catalog.multistore-210.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-212-2026-12-28.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base,batch);
  const report = screenReviewedBatch(base,batch);
  assert.deepEqual(report.readyIndices,[0,1]);
  assert.equal(report.proposedCount,212);
  assert.equal(JSON.stringify(base),before);
  assert.equal(JSON.stringify(next,null,2)+"\n",read("catalog.multistore-212.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next,{requirePublishable:true}),next);
  assert.deepEqual(next.games.slice(0,210),base.games);
  assert.deepEqual(next.sources.slice(0,167),base.sources);
  assert.equal(next.games.length,212);
  assert.equal(next.sources.length,169);
  assert.equal(new Set(next.games.map(g=>g.id)).size,212);
  assert.equal(next.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,211);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,276);
  assert.equal(new Set(links.map(l=>l.url)).size,276);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(s=>[s,links.filter(l=>l.store===s).length])),{steam:204,googleplay:38,itch:34});
  for(const [id,app,name,aliases] of [
    ["wikidata:q2374","3910","Sid Meier's Civilization III",["Civilization III"]],
    ["wikidata:q279744","70","Half-Life",[]]
  ]) {
    assert.equal(resolveCatalogIdentity(base,id),null);
    assert.equal(resolveCatalogIdentity(next,id),id);
    assert.deepEqual(next.games.filter(g=>g.storeLinks.some(l=>l.url==="https://store.steampowered.com/app/"+app)).map(g=>g.id),[id]);
    const g=next.games.find(g=>g.id===id);
    assert.equal(g.name,name);
    assert.equal(g.kind,"game");
    assert.equal(g.parentId,null);
    assert.deepEqual(g.aliases,aliases);
    for(const field of ["description","mechanics","themes","platforms","coop"]) assert.equal(g[field],null);
  }
  assert.equal(resolveCatalogIdentity(next,"Civilization III"),"wikidata:q2374");
  for(const id of ["wikidata:q2377","wikidata:q2385","wikidata:q24050047","wikidata:q193581"])
    assert.equal(resolveCatalogIdentity(next,id),id);
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-212"}));
  const conflict={...batch,games:[batch.games[0],batch.games[0]]};
  assert.throws(()=>appendReviewedMixedStore(base,conflict));
  assert.deepEqual(screenReviewedBatch(base,conflict).readyIndices,[]);
  for(const change of [
    g=>g.stores[0].url="https://store.steampowered.com/bundle/3910",
    g=>g.name="Half-Life 2",
    g=>g.stores[0].id="70"
  ]) {
    const bad=JSON.parse(JSON.stringify(batch));
    bad.games=[bad.games[0]];
    change(bad.games[0]);
    assert.throws(()=>appendReviewedMixedStore(base,bad));
    assert.deepEqual(screenReviewedBatch(base,bad).readyIndices,[]);
  }
});
