import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("200 candidate adds two distinct released open-source games", () => {
  const base = JSON.parse(read("catalog.multistore-198.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-200-2026-12-23.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base,batch);
  const report = screenReviewedBatch(base,batch);
  assert.deepEqual(report.readyIndices,[0,1]);
  assert.equal(report.proposedCount,200);
  assert.equal(JSON.stringify(base),before);
  assert.equal(JSON.stringify(next,null,2)+"\n",read("catalog.multistore-200.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next,{requirePublishable:true}),next);
  assert.deepEqual(next.games.slice(0,198),base.games);
  assert.deepEqual(next.sources.slice(0,155),base.sources);
  assert.equal(next.games.length,200);
  assert.equal(next.sources.length,157);
  assert.equal(new Set(next.games.map(g=>g.id)).size,200);
  assert.equal(next.games.filter(g=>g.kind==="game" && g.storeLinks.length).length,199);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,260);
  assert.equal(new Set(links.map(l=>l.url)).size,260);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(s=>[s,links.filter(l=>l.store===s).length])),{steam:192,googleplay:38,itch:30});
  for (const receipt of batch.games) {
    const id="wikidata:"+receipt.identity.id.toLowerCase();
    assert.equal(resolveCatalogIdentity(base,id),null);
    assert.equal(resolveCatalogIdentity(next,id),id);
    const g=next.games.find(g=>g.id===id);
    assert.equal(g.name,receipt.name);
    assert.equal(g.kind,"game");
    assert.equal(g.parentId,null);
    for(const s of receipt.stores) {
      assert.ok(g.externalIds.some(e=>e.provider===s.store&&e.id===s.id));
      assert.deepEqual(next.games.filter(g=>g.storeLinks.some(l=>l.url===s.url)).map(g=>g.id),[id]);
    }
    for(const field of ["description","mechanics","themes","platforms","coop"]) assert.equal(g[field],null);
  }
  assert.equal(resolveCatalogIdentity(next,"Battle for Wesnoth"),"wikidata:q214142");
  const wesnoth=next.games.find(g=>g.id==="wikidata:q214142");
  assert.deepEqual(wesnoth.externalIds.filter(e=>e.provider==="wikidata").map(e=>e.id),["Q214142","Q130723246","Q16423518"]);
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-200"}));
  const conflict={...batch,games:[batch.games[0],batch.games[0]]};
  assert.throws(()=>appendReviewedMixedStore(base,conflict));
  assert.deepEqual(screenReviewedBatch(base,conflict).readyIndices,[]);
  const wrong=JSON.parse(JSON.stringify(batch));
  wrong.games[0].stores[0].url="https://store.steampowered.com/bundle/599390";
  assert.throws(()=>appendReviewedMixedStore(base,wrong));
  assert.deepEqual(screenReviewedBatch(base,wrong).readyIndices,[1]);
});
