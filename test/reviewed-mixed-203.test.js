import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("203 candidate adds two distinct Klei base releases with stable identities", () => {
  const base = JSON.parse(read("catalog.multistore-201.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-203-2026-12-24.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base,batch);
  const report = screenReviewedBatch(base,batch);
  assert.deepEqual(report.readyIndices,[0,1]);
  assert.equal(report.proposedCount,203);
  assert.equal(JSON.stringify(base),before);
  assert.equal(JSON.stringify(next,null,2)+"\n",read("catalog.multistore-203.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next,{requirePublishable:true}),next);
  assert.deepEqual(next.games.slice(0,201),base.games);
  assert.deepEqual(next.sources.slice(0,158),base.sources);
  assert.equal(next.games.length,203);
  assert.equal(next.sources.length,160);
  assert.equal(new Set(next.games.map(g=>g.id)).size,203);
  assert.equal(next.games.filter(g=>g.kind==="game" && g.storeLinks.length).length,202);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,264);
  assert.equal(new Set(links.map(l=>l.url)).size,264);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(s=>[s,links.filter(l=>l.store===s).length])),{steam:195,googleplay:38,itch:31});
  for (const [id,name,qid,redirect,app] of [
    ["wikidata:q28232693","Oxygen Not Included","Q28232693","Q130720591","457140"],
    ["wikidata:q3208174","Don't Starve","Q3208174","Q55704302","219740"]
  ]) {
    assert.equal(resolveCatalogIdentity(base,id),null);
    assert.equal(resolveCatalogIdentity(next,id),id);
    const g=next.games.find(g=>g.id===id);
    assert.equal(g.name,name);
    assert.equal(g.kind,"game");
    assert.equal(g.parentId,null);
    assert.deepEqual(g.externalIds,[{provider:"wikidata",id:qid},{provider:"wikidata",id:redirect},{provider:"steam",id:app}]);
    assert.deepEqual(next.games.filter(g=>g.storeLinks.some(l=>l.url==="https://store.steampowered.com/app/"+app)).map(g=>g.id),[id]);
    for(const field of ["description","mechanics","themes","platforms","coop"]) assert.equal(g[field],null);
  }
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-203"}));
  const conflict={...batch,games:[batch.games[0],batch.games[0]]};
  assert.throws(()=>appendReviewedMixedStore(base,conflict));
  assert.deepEqual(screenReviewedBatch(base,conflict).readyIndices,[]);
  const wrong=JSON.parse(JSON.stringify(batch));
  wrong.games[0].stores[0].url="https://store.steampowered.com/bundle/457140";
  assert.throws(()=>appendReviewedMixedStore(base,wrong));
  assert.deepEqual(screenReviewedBatch(base,wrong).readyIndices,[1]);
});
