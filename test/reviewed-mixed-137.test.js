import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("137 candidate preserves history and adds two distinct Frog Detective games across four stores links", () => {
  const base = JSON.parse(read("catalog.multistore-135.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-137-2026-12-07.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base, batch);
  const report = screenReviewedBatch(base, batch);
  assert.deepEqual(report.readyIndices, [0,1]);
  assert.equal(report.proposedCount,137);
  assert.equal(JSON.stringify(base),before);
  assert.equal(JSON.stringify(next,null,2)+"\n",read("catalog.multistore-137.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next,{requirePublishable:true}),next);
  assert.deepEqual(next.games.slice(0,135),base.games);
  assert.deepEqual(next.sources.slice(0,92),base.sources);
  assert.equal(next.sources.length,94);
  assert.equal(next.games.length,137);
  assert.equal(new Set(next.games.map(g=>g.id)).size,137);
  assert.equal(next.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,136);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,178);
  assert.equal(new Set(links.map(s=>s.url)).size,178);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store=>[store,links.filter(s=>s.store===store).length])),{steam:129,googleplay:27,itch:22});
  for (const row of batch.games) {
    const id="wikidata:"+row.identity.id.toLowerCase();
    const game=next.games.find(g=>g.id===id);
    assert.equal(resolveCatalogIdentity(next,id),id);
    assert.equal(resolveCatalogIdentity(base,id),null);
    assert.equal(next.games.filter(g=>g.name===row.name).length,1);
    assert.equal(game.name,row.name);
    assert.deepEqual(game.aliases,row.reviewedAliases.map(a=>a.name));
    for (const alias of game.aliases) assert.equal(resolveCatalogIdentity(next,alias),id);
    assert.deepEqual(game.externalIds,[{provider:"wikidata",id:row.identity.id},...row.stores.map(({store,id})=>({provider:store,id}))]);
    assert.deepEqual(game.storeLinks,row.stores.map(({store,url})=>({store,url})));
    for (const field of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[field],null);
  }
  assert.notEqual(resolveCatalogIdentity(next,"The Haunted Island, a Frog Detective Game"),resolveCatalogIdentity(next,"Frog Detective 2"));
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-137"}));
});
