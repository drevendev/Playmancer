import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("216 candidate adds two distinct strategy base games and preserves the 214 snapshot", () => {
  const base = JSON.parse(read("catalog.multistore-214.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-216-2026-12-28.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base,batch);
  const report = screenReviewedBatch(base,batch);
  assert.deepEqual(report.readyIndices,[0,1]);
  assert.equal(report.proposedCount,216);
  assert.equal(JSON.stringify(base),before);
  assert.equal(JSON.stringify(next,null,2)+"\n",read("catalog.multistore-216.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next,{requirePublishable:true}),next);
  assert.deepEqual(next.games.slice(0,214),base.games);
  assert.deepEqual(next.sources.slice(0,171),base.sources);
  assert.equal(next.games.length,216);
  assert.equal(next.sources.length,173);
  assert.equal(new Set(next.games.map(g=>g.id)).size,216);
  assert.equal(next.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,215);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,280);
  assert.equal(new Set(links.map(l=>l.url)).size,280);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(s=>[s,links.filter(l=>l.store===s).length])),{steam:208,googleplay:38,itch:34});
  for(const [id,name,app,aliases] of [
    ["wikidata:q55154676","Age of Empires IV","1466860",["Age of Empires 4","Age of Empires IV: Anniversary Edition","AoE 4"]],
    ["wikidata:q114858023","Age of Mythology: Retold","1934680",["Age of Mythology Retold","AoMR"]]
  ]) {
    const url="https://store.steampowered.com/app/"+app;
    assert.equal(resolveCatalogIdentity(base,id),null);
    const g=next.games.find(g=>g.id===id);
    assert.equal(g.name,name);
    assert.equal(g.kind,"game");
    assert.deepEqual(g.aliases,aliases);
    for(const token of [id,...aliases]) assert.equal(resolveCatalogIdentity(next,token),id);
    assert.deepEqual(next.games.filter(g=>g.storeLinks.some(l=>l.url===url)).map(g=>g.id),[id]);
    assert.deepEqual(g.externalIds,[{provider:"wikidata",id:id.split(":")[1].toUpperCase()},{provider:"steam",id:app}]);
    for(const field of ["description","mechanics","themes","platforms","coop","parentId"]) assert.equal(g[field],null);
  }
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-216"}));
  const conflict={...batch,games:[batch.games[0],batch.games[0]]};
  assert.throws(()=>appendReviewedMixedStore(base,conflict));
  assert.deepEqual(screenReviewedBatch(base,conflict).readyIndices,[]);
  for(const mutate of [
    g=>g.stores[0].url="https://store.steampowered.com/bundle/1466860",
    g=>g.name="Age of Empires II: Definitive Edition",
    g=>g.stores[0].id="813780",
    g=>g.reviewedAliases[0].name="AoE2DE"
  ]) {
    const bad=JSON.parse(JSON.stringify(batch));
    mutate(bad.games[0]);
    assert.throws(()=>appendReviewedMixedStore(base,bad));
    assert.deepEqual(screenReviewedBatch(base,bad).readyIndices,[1]);
  }
});
