import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("150 candidate adds distinct Paladins and Old World base games", () => {
  const base = JSON.parse(read("catalog.multistore-148.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-150-2026-12-10.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base, batch);
  const report = screenReviewedBatch(base, batch);
  assert.deepEqual(report.readyIndices, [0,1]);
  assert.equal(report.proposedCount,150);
  assert.equal(JSON.stringify(base),before);
  assert.equal(JSON.stringify(next,null,2)+"\n",read("catalog.multistore-150.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next,{requirePublishable:true}),next);
  assert.deepEqual(next.games.slice(0,148),base.games);
  assert.deepEqual(next.sources.slice(0,105),base.sources);
  assert.equal(next.sources.length,107);
  assert.equal(next.games.length,150);
  assert.equal(new Set(next.games.map(g=>g.id)).size,150);
  assert.equal(next.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,149);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,197);
  assert.equal(new Set(links.map(s=>s.url)).size,197);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store=>[store,links.filter(s=>s.store===store).length])),{steam:142,googleplay:30,itch:25});
  for (const row of batch.games) {
    const id="wikidata:"+row.identity.id.toLowerCase();
    const game=next.games.find(g=>g.id===id);
    assert.equal(resolveCatalogIdentity(base,id),null);
    assert.equal(resolveCatalogIdentity(next,id),id);
    assert.equal(game.name,row.name);
    assert.equal(next.games.filter(g=>g.name===row.name).length,1);
    assert.deepEqual(game.aliases,[]);
    assert.deepEqual(game.externalIds,[{provider:"wikidata",id:row.identity.id},...row.stores.map(({store,id})=>({provider:store,id}))]);
    assert.deepEqual(game.storeLinks,row.stores.map(({store,url})=>({store,url})));
    for (const field of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[field],null);
  }
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-150"}));
  const namesake=structuredClone(batch);
  // Invented identity for a title-only collision fixture, never published.
  namesake.games[0].identity={provider:"wikidata",id:"Q999999999",reference:"https://www.wikidata.org/wiki/Q999999999",redirectQids:[]};
  const both={...batch,games:[batch.games[0],namesake.games[0]]};
  assert.throws(()=>appendReviewedMixedStore(base,both));
  assert.deepEqual(screenReviewedBatch(base,both).readyIndices,[]);
  const bundle=structuredClone(batch);
  bundle.games[1].stores[0].url="https://store.steampowered.com/bundle/50478/";
  assert.throws(()=>appendReviewedMixedStore(base,bundle));
});
