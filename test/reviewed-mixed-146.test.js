import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("146 candidate adds distinct Endless Legend and Dungeon of the Endless base games", () => {
  const base = JSON.parse(read("catalog.multistore-144.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-146-2026-12-09.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base, batch);
  const report = screenReviewedBatch(base, batch);
  assert.deepEqual(report.readyIndices, [0,1]);
  assert.equal(report.proposedCount,146);
  assert.equal(JSON.stringify(base),before);
  assert.equal(JSON.stringify(next,null,2)+"\n",read("catalog.multistore-146.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next,{requirePublishable:true}),next);
  assert.deepEqual(next.games.slice(0,144),base.games);
  assert.deepEqual(next.sources.slice(0,101),base.sources);
  assert.equal(next.sources.length,103);
  assert.equal(next.games.length,146);
  assert.equal(new Set(next.games.map(g=>g.id)).size,146);
  assert.equal(next.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,145);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,191);
  assert.equal(new Set(links.map(s=>s.url)).size,191);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store=>[store,links.filter(s=>s.store===store).length])),{steam:138,googleplay:29,itch:24});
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
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-146"}));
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
