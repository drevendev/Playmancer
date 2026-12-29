import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("218 candidate preserves the 216 snapshot and adds two distinct roguelike releases", () => {
  const base = JSON.parse(read("catalog.multistore-216.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-218-2026-12-29.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base,batch);
  assert.deepEqual(screenReviewedBatch(base,batch).readyIndices,[0,1]);
  assert.equal(screenReviewedBatch(base,batch).proposedCount,218);
  assert.equal(JSON.stringify(base),before);
  assert.equal(JSON.stringify(next,null,2)+"\n",read("catalog.multistore-218.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next,{requirePublishable:true}),next);
  assert.deepEqual(next.games.slice(0,216),base.games);
  assert.deepEqual(next.sources.slice(0,173),base.sources);
  assert.equal(next.games.length,218);
  assert.equal(next.sources.length,175);
  assert.equal(new Set(next.games.map(g=>g.id)).size,218);
  assert.equal(next.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,217);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,282);
  assert.equal(new Set(links.map(l=>l.url)).size,282);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(s=>[s,links.filter(l=>l.store===s).length])),{steam:210,googleplay:38,itch:34});
  for(const [qid,name,app,redirect] of [["Q16267631","The Binding of Isaac: Rebirth","250900","Q130720556"],["Q23759338","Enter the Gungeon","311690","Q23897982"]]) {
    const id="wikidata:"+qid.toLowerCase(), g=next.games.find(x=>x.id===id);
    assert.equal(g.name,name);
    assert.equal(g.kind,"game");
    assert.deepEqual(g.externalIds,[{provider:"wikidata",id:qid},{provider:"wikidata",id:redirect},{provider:"steam",id:app}]);
    assert.deepEqual(next.games.filter(x=>x.storeLinks.some(l=>l.url==="https://store.steampowered.com/app/"+app)).map(x=>x.id),[id]);
    for(const f of ["description","mechanics","themes","platforms","coop","parentId"]) assert.equal(g[f],null);
  }
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-218"}));
  for(const mutate of [
    g=>g.stores[0].url="https://store.steampowered.com/bundle/250900",
    g=>g.name="Hades",
    g=>g.identity.redirectQids=["Q23013817"]
  ]) {
    const bad=JSON.parse(JSON.stringify(batch)); mutate(bad.games[0]);
    assert.throws(()=>appendReviewedMixedStore(base,bad));
    assert.deepEqual(screenReviewedBatch(base,bad).readyIndices,[1]);
  }
});
