import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");

test("182 candidate adds one released game across three stores without changing historical records", () => {
  const base = JSON.parse(read("catalog.multistore-181.real.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-182-2026-12-17.json"));
  const before = JSON.stringify(base);
  const next = appendReviewedMixedStore(base, batch);
  const report = screenReviewedBatch(base, batch);
  assert.deepEqual(report.readyIndices, [0]);
  assert.equal(report.proposedCount, 182);
  assert.equal(JSON.stringify(base), before);
  assert.equal(JSON.stringify(next, null, 2) + "\n", read("catalog.multistore-182.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next, {requirePublishable:true}), next);
  assert.deepEqual(next.games.slice(0,181), base.games);
  assert.deepEqual(next.sources.slice(0,138), base.sources);
  assert.equal(next.sources.length,139);
  assert.equal(next.games.length,182);
  assert.equal(new Set(next.games.map(g=>g.id)).size,182);
  assert.equal(next.games.filter(g=>g.kind==="game" && g.storeLinks.length).length,181);
  const links = next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,235);
  assert.equal(new Set(links.map(s=>s.url)).size,235);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store=>[store,links.filter(s=>s.store===store).length])),{steam:174,googleplay:34,itch:27});
  const id = "wikidata:q56162146";
  assert.equal(resolveCatalogIdentity(base,id),null);
  assert.equal(resolveCatalogIdentity(next,id),id);
  const game=next.games.find(g=>g.id===id);
  assert.equal(game.name,"Shattered Pixel Dungeon");
  assert.equal(game.kind,"game");
  assert.equal(game.parentId,null);
  assert.deepEqual(game.aliases,[]);
  assert.deepEqual(game.externalIds,[
    {provider:"wikidata",id:"Q56162146"},
    {provider:"googleplay",id:"com.shatteredpixel.shatteredpixeldungeon"},
    {provider:"itch",id:"shattered-pixel.itch.io/shattered-pixel-dungeon"},
    {provider:"steam",id:"1769170"}
  ]);
  assert.deepEqual(game.storeLinks,[
    {store:"googleplay",url:"https://play.google.com/store/apps/details?id=com.shatteredpixel.shatteredpixeldungeon"},
    {store:"itch",url:"https://shattered-pixel.itch.io/shattered-pixel-dungeon"},
    {store:"steam",url:"https://store.steampowered.com/app/1769170"}
  ]);
  for(const field of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[field],null);
  assert.throws(()=>appendReviewedMixedStore(next,{...batch,snapshotId:"duplicate-candidate-182"}));
  const conflict={...batch,games:[batch.games[0],batch.games[0]]};
  assert.throws(()=>appendReviewedMixedStore(base,conflict));
  assert.deepEqual(screenReviewedBatch(base,conflict).readyIndices,[]);
  const bundle=JSON.parse(JSON.stringify(batch));
  bundle.games[0].stores[2].url="https://store.steampowered.com/bundle/12345/";
  assert.throws(()=>appendReviewedMixedStore(base,bundle));
  const wrongPublisher=JSON.parse(JSON.stringify(batch));
  wrongPublisher.games[0].stores[1].url="https://another-publisher.itch.io/shattered-pixel-dungeon";
  assert.throws(()=>appendReviewedMixedStore(base,wrongPublisher));
});
