import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("267 candidate preserves 264 and admits three reviewed IncrementalDB releases", () => {
  const base = JSON.parse(read("catalog.multistore-264.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-267-2027-01-02.json"));
  const before = JSON.stringify(base);
  const report = screenReviewedBatch(base, batch);
  assert.deepEqual(report.readyIndices, Array.from({length:3}, (_,i)=>i));
  assert.equal(report.proposedCount, 267);
  const next = appendReviewedMixedStore(base, batch);
  assert.equal(JSON.stringify(base), before);
  assert.equal(JSON.stringify(next,null,2)+"\n", read("catalog.multistore-267.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next,{requirePublishable:true}),next);
  assert.deepEqual(next.games.slice(0,264),base.games);
  assert.deepEqual(next.sources.slice(0,221),base.sources);
  assert.equal(next.games.length,267);
  assert.equal(next.sources.length,224);
  assert.equal(new Set(next.games.map(g=>g.id)).size,267);
  assert.equal(next.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,266);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,347);
  assert.equal(new Set(links.map(l=>l.url)).size,347);
  assert.deepEqual(["steam","googleplay","itch"].map(s=>links.filter(l=>l.store===s).length),[247,53,47]);
  for (const row of batch.games) {
    const id="incrementaldb:game."+row.identity.id;
    assert.equal(resolveCatalogIdentity(base,id),null);
    assert.equal(resolveCatalogIdentity(next,id),id);
    const game=next.games.find(g=>g.id===id);
    assert.equal(game.name,row.name);
    assert.equal(game.kind,"game");
    assert.deepEqual(game.aliases,[]);
    const stores=[...row.stores].sort((a,b)=>a.store<b.store?-1:a.store>b.store?1:0);
    assert.deepEqual(game.externalIds,[{provider:"incrementaldb",id:row.identity.id},...stores.map(s=>({provider:s.store,id:s.id}))]);
    assert.deepEqual(game.storeLinks,stores.map(s=>({store:s.store,url:s.url})));
    for (const store of stores) assert.deepEqual(next.games.filter(g=>g.storeLinks.some(l=>l.url===store.url)).map(g=>g.id),[id]);
    for (const field of ["description","mechanics","themes","platforms","coop","parentId"]) assert.equal(game[field],null);
    const source=next.sources.find(s=>s.id===game.sourceId);
    assert.equal(source.rights.reference,row.releaseEvidence);
    assert.deepEqual(source.rights.fields,["id","kind","name","sourceId","externalIds","storeLinks"]);
    assert.ok(source.attribution.includes(row.identity.reference));
  }
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-267"}));
  for (const mutate of [
    b=>b.games[0].releaseEvidence=b.games[0].identity.reference,
    b=>b.games[0].name="Hades",
    b=>{b.games[0].stores[0].id="413150";b.games[0].stores[0].url="https://store.steampowered.com/app/413150";b.games[0].releaseEvidence=b.games[0].stores[0].url;},
    b=>b.games[0].reviewedBaseGame=false
  ]) {
    const bad=structuredClone(batch);
    mutate(bad);
    assert.throws(()=>appendReviewedMixedStore(base,bad));
    assert.equal(screenReviewedBatch(base,bad).readyIndices.includes(0),false);
  }
});
