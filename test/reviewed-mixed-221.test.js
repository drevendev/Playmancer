import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("221 candidate adds Harmony without changing historical records", () => {
  const base = JSON.parse(read("catalog.multistore-220.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-221-2026-12-29.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base,batch);
  const report = screenReviewedBatch(base,batch);
  assert.deepEqual(report.readyIndices,[0]);
  assert.equal(report.proposedCount,221);
  assert.equal(JSON.stringify(base),before);
  assert.equal(JSON.stringify(next,null,2)+"\n",read("catalog.multistore-221.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next,{requirePublishable:true}),next);
  assert.deepEqual(next.games.slice(0,220),base.games);
  assert.deepEqual(next.sources.slice(0,177),base.sources);
  assert.equal(next.games.length,221);
  assert.equal(next.sources.length,178);
  assert.equal(new Set(next.games.map(g=>g.id)).size,221);
  assert.equal(next.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,220);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,286);
  assert.equal(new Set(links.map(l=>l.url)).size,286);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(s=>[s,links.filter(l=>l.store===s).length])),{steam:213,googleplay:38,itch:35});
  const id="wikidata:q116734042";
  assert.equal(resolveCatalogIdentity(base,id),null);
  assert.equal(resolveCatalogIdentity(next,id),id);
  const g=next.games.at(-1);
  assert.equal(g.id,id);
  assert.equal(g.name,"Harmony: The Fall of Reverie");
  assert.equal(g.kind,"game");
  assert.deepEqual(g.externalIds,[{provider:"wikidata",id:"Q116734042"},{provider:"steam",id:"1966420"}]);
  assert.deepEqual(g.storeLinks,[{store:"steam",url:"https://store.steampowered.com/app/1966420"}]);
  assert.deepEqual(next.games.filter(x=>x.storeLinks.some(l=>l.url===g.storeLinks[0].url)).map(x=>x.id),[id]);
  for (const f of ["description","mechanics","themes","platforms","coop","parentId"]) assert.equal(g[f],null);
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-221"}));
  for (const mutate of [
    r=>r.stores[0].url="https://store.steampowered.com/bundle/1966420",
    r=>r.name="Hades",
    r=>r.identity.redirectQids=["Q23013817"],
    r=>{r.stores[0].id="413150";r.stores[0].url="https://store.steampowered.com/app/413150";}
  ]) {
    const bad=JSON.parse(JSON.stringify(batch)); mutate(bad.games[0]);
    assert.throws(()=>appendReviewedMixedStore(base,bad));
    assert.deepEqual(screenReviewedBatch(base,bad).readyIndices,[]);
  }
});
