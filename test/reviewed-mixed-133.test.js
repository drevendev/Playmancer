import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("133 candidate preserves the prior catalog and adds two canonical games with four storefront links", () => {
  const base = JSON.parse(read("catalog.multistore-131.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-133-2026-12-06.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base, batch);
  const report = screenReviewedBatch(base, batch);
  assert.deepEqual(report.readyIndices, [0, 1]);
  assert.equal(report.proposedCount, 133);
  assert.equal(JSON.stringify(base), before);
  assert.equal(JSON.stringify(next, null, 2) + "\n", read("catalog.multistore-133.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next, {requirePublishable:true}), next);
  assert.deepEqual(next.games.slice(0,131), base.games);
  assert.deepEqual(next.sources.slice(0,88), base.sources);
  assert.equal(next.sources.length, 90);
  assert.equal(next.games.length, 133);
  assert.equal(new Set(next.games.map(g=>g.id)).size,133);
  assert.equal(next.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,132);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,171);
  assert.equal(new Set(links.map(s=>s.url)).size,171);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store=>[store,links.filter(s=>s.store===store).length])),{steam:125,googleplay:27,itch:19});
  assert.equal(resolveCatalogIdentity(next,"Жизнь и страдания господина Бранте"),"wikidata:q110740273");
  assert.equal(resolveCatalogIdentity(next,"Golf Club: Wasteland"),"wikidata:q97212081");
  for (const row of batch.games) {
    const id="wikidata:"+row.identity.id.toLowerCase();
    const game=next.games.find(g=>g.id===id);
    assert.equal(resolveCatalogIdentity(next,id),id);
    assert.equal(resolveCatalogIdentity(base,id),null);
    assert.equal(next.games.filter(g=>g.name===row.name).length,1);
    assert.equal(game.name,row.name);
    assert.deepEqual(game.externalIds,[{provider:"wikidata",id:row.identity.id},...row.stores.map(({store,id})=>({provider:store,id}))]);
    assert.deepEqual(game.storeLinks,row.stores.map(({store,url})=>({store,url})));
    for (const field of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[field],null);
  }
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-133"}));
});
