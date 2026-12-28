import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("213 candidate adds one Age of Empires II base-game card with reviewed aliases", () => {
  const base = JSON.parse(read("catalog.multistore-212.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-213-2026-12-28.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base,batch);
  const report = screenReviewedBatch(base,batch);
  assert.deepEqual(report.readyIndices,[0]);
  assert.equal(report.proposedCount,213);
  assert.equal(JSON.stringify(base),before);
  assert.equal(JSON.stringify(next,null,2)+"\n",read("catalog.multistore-213.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next,{requirePublishable:true}),next);
  assert.deepEqual(next.games.slice(0,212),base.games);
  assert.deepEqual(next.sources.slice(0,169),base.sources);
  assert.equal(next.games.length,213);
  assert.equal(next.sources.length,170);
  assert.equal(new Set(next.games.map(g=>g.id)).size,213);
  assert.equal(next.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,212);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,277);
  assert.equal(new Set(links.map(l=>l.url)).size,277);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(s=>[s,links.filter(l=>l.store===s).length])),{steam:205,googleplay:38,itch:34});
  const id="wikidata:q63463133";
  const url="https://store.steampowered.com/app/813780";
  assert.equal(resolveCatalogIdentity(base,id),null);
  for(const token of [id,"AoE2DE","Age of Empires 2: Definitive Edition"]) assert.equal(resolveCatalogIdentity(next,token),id);
  assert.deepEqual(next.games.filter(g=>g.storeLinks.some(l=>l.url===url)).map(g=>g.id),[id]);
  const g=next.games.find(g=>g.id===id);
  assert.equal(g.name,"Age of Empires II: Definitive Edition");
  assert.equal(g.kind,"game");
  assert.deepEqual(g.aliases,["Age of Empires 2: Definitive Edition","AoE2DE"]);
  assert.deepEqual(g.externalIds,[{provider:"wikidata",id:"Q63463133"},{provider:"steam",id:"813780"}]);
  for(const field of ["description","mechanics","themes","platforms","coop","parentId"]) assert.equal(g[field],null);
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-213"}));
  const conflict={...batch,games:[batch.games[0],batch.games[0]]};
  assert.throws(()=>appendReviewedMixedStore(base,conflict));
  assert.deepEqual(screenReviewedBatch(base,conflict).readyIndices,[]);
  for(const change of [
    g=>g.stores[0].url="https://store.steampowered.com/bundle/813780",
    g=>g.name="Half-Life",
    g=>g.stores[0].id="70",
    g=>g.reviewedAliases[0].name="Civilization III"
  ]) {
    const bad=JSON.parse(JSON.stringify(batch));
    change(bad.games[0]);
    assert.throws(()=>appendReviewedMixedStore(base,bad));
    assert.deepEqual(screenReviewedBatch(base,bad).readyIndices,[]);
  }
});
