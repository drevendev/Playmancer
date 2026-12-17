import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("181 candidate appends three cross-store base games without changing historical records", () => {
  const base = JSON.parse(read("catalog.multistore-178.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-181-2026-12-17.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base, batch);
  const report = screenReviewedBatch(base, batch);
  assert.deepEqual(report.readyIndices, [0,1,2]);
  assert.equal(report.proposedCount, 181);
  assert.equal(JSON.stringify(base), before);
  assert.equal(JSON.stringify(next, null, 2) + "\n", read("catalog.multistore-181.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next, {requirePublishable:true}), next);
  assert.deepEqual(next.games.slice(0,178), base.games);
  assert.deepEqual(next.sources.slice(0,135), base.sources);
  assert.equal(next.sources.length,138);
  assert.equal(next.games.length,181);
  assert.equal(new Set(next.games.map(g=>g.id)).size,181);
  assert.equal(next.games.filter(g=>g.kind==="game" && g.storeLinks.length).length,180);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,232);
  assert.equal(new Set(links.map(s=>s.url)).size,232);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store=>[store,links.filter(s=>s.store===store).length])),{steam:173,googleplay:33,itch:26});
  const expected = [
    {
      "name": "Loop Hero",
      "q": "Q105683340",
      "steam": "1282730",
      "play": "com.playdigious.loophero"
    },
    {
      "name": "Chants of Sennaar",
      "q": "Q122234668",
      "steam": "1931770",
      "play": "com.playdigious.chantsofsennaar"
    },
    {
      "name": "Besiege",
      "q": "Q21152203",
      "steam": "346010",
      "play": "com.playdigious.besiege"
    }
  ];
  for (const {name,q,steam,play} of expected) {
    const id="wikidata:"+q.toLowerCase();
    const game=next.games.find(g=>g.id===id);
    assert.equal(resolveCatalogIdentity(base,id),null);
    assert.equal(resolveCatalogIdentity(next,id),id);
    assert.equal(game.name,name);
    assert.equal(game.kind,"game");
    assert.equal(game.parentId,null);
    assert.deepEqual(game.aliases,[]);
    assert.deepEqual(game.externalIds,[{provider:"wikidata",id:q},{provider:"googleplay",id:play},{provider:"steam",id:steam}]);
    assert.deepEqual(game.storeLinks,[{store:"googleplay",url:"https://play.google.com/store/apps/details?id="+play},{store:"steam",url:"https://store.steampowered.com/app/"+steam}]);
    for(const field of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[field],null);
  }
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-181"}));
  const conflict={...batch,games:[batch.games[0],batch.games[0]]};
  assert.throws(()=>appendReviewedMixedStore(base,conflict));
  assert.deepEqual(screenReviewedBatch(base,conflict).readyIndices,[]);
  const bundle=JSON.parse(JSON.stringify(batch));
  bundle.games[0].stores[1].url="https://store.steampowered.com/bundle/12345/";
  assert.throws(()=>appendReviewedMixedStore(base,bundle));
  const reusedPackage=JSON.parse(JSON.stringify(batch));
  reusedPackage.games[1].stores[0]=reusedPackage.games[0].stores[0];
  assert.throws(()=>appendReviewedMixedStore(base,reusedPackage));
  assert.deepEqual(screenReviewedBatch(base,reusedPackage).readyIndices,[2]);
});
