import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("220 candidate adds two released developer-project games without conflating storefronts", () => {
  const base = JSON.parse(read("catalog.multistore-218.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-220-2026-12-29.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base,batch);
  const report = screenReviewedBatch(base,batch);
  assert.deepEqual(report.readyIndices,[0,1]);
  assert.equal(report.proposedCount,220);
  assert.equal(JSON.stringify(base),before);
  assert.equal(JSON.stringify(next,null,2)+"\n",read("catalog.multistore-220.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next,{requirePublishable:true}),next);
  assert.deepEqual(next.games.slice(0,218),base.games);
  assert.deepEqual(next.sources.slice(0,175),base.sources);
  assert.equal(next.games.length,220);
  assert.equal(next.sources.length,177);
  assert.equal(new Set(next.games.map(g=>g.id)).size,220);
  assert.equal(next.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,219);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,285);
  assert.equal(new Set(links.map(l=>l.url)).size,285);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(s=>[s,links.filter(l=>l.store===s).length])),{steam:212,googleplay:38,itch:35});
  const expected=[
    ["github:cleverraven.cataclysm-dda","Cataclysm: Dark Days Ahead","cleverraven/cataclysm-dda",["https://store.steampowered.com/app/2330750"]],
    ["github:vittorioromeo.ssvopenhexagon","Open Hexagon","vittorioromeo/ssvopenhexagon",["https://vittorioromeo.itch.io/open-hexagon","https://store.steampowered.com/app/1358090"]]
  ];
  for (const [id,name,project,urls] of expected) {
    assert.equal(resolveCatalogIdentity(base,id),null);
    assert.equal(resolveCatalogIdentity(next,id),id);
    const g=next.games.find(x=>x.id===id);
    assert.equal(g.name,name);
    assert.equal(g.kind,"game");
    assert.deepEqual(g.externalIds[0],{provider:"github",id:project});
    assert.deepEqual(g.storeLinks.map(l=>l.url),urls);
    for(const url of urls) assert.deepEqual(next.games.filter(x=>x.storeLinks.some(l=>l.url===url)).map(x=>x.id),[id]);
    for(const f of ["description","mechanics","themes","platforms","coop","parentId"]) assert.equal(g[f],null);
  }
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-220"}));
  for (const mutate of [
    g=>g.stores[0].url="https://store.steampowered.com/bundle/2330750",
    g=>g.name="Hades",
    g=>g.identity.redirectQids=["Q23013817"]
  ]) {
    const bad=JSON.parse(JSON.stringify(batch)); mutate(bad.games[0]);
    assert.throws(()=>appendReviewedMixedStore(base,bad));
    assert.deepEqual(screenReviewedBatch(base,bad).readyIndices,[1]);
  }
});
