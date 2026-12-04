import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { enrichReviewedStore } from "../scripts/enrich-reviewed-store.mjs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { validateCatalogSnapshot } from "../src/catalog.js";

const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");
const base = JSON.parse(read("catalog.multistore-121.real.json"));
const enrichment = JSON.parse(read("reviewed-store-enrichment-2026-12-04.json"));
const batch = JSON.parse(read("reviewed-mixed-batch-122-2026-12-04.json"));

test("122-profile snapshot composes the accepted enrichment and one new base-game receipt", () => {
  const priorBytes = JSON.stringify(base);
  const prior = validateCatalogSnapshot(base, {requirePublishable:true});
  const enriched = enrichReviewedStore(base, enrichment);
  const report = screenReviewedBatch(enriched, batch);
  assert.deepEqual(report.readyIndices, [0]);
  assert.equal(report.baseCount, 121);
  assert.equal(report.proposedCount, 122);
  const result = appendReviewedMixedStore(enriched, batch);
  assert.equal(JSON.stringify(result, null, 2) + "\n", read("catalog.multistore-122.real.json"));
  assert.equal(JSON.stringify(base), priorBytes);
  assert.deepEqual(result.games.slice(0,121), enriched.games);
  assert.deepEqual(result.sources.slice(0,prior.sources.length), prior.sources);
  assert.equal(result.sources.length,prior.sources.length+2);
  assert.equal(result.games.length,122);
  assert.equal(new Set(result.games.map(g=>g.id)).size,122);
  assert.equal(result.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,121);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store=>[store,
    result.games.filter(g=>g.storeLinks.some(s=>s.store===store)).length])),{steam:114,googleplay:23,itch:18});
  assert.equal(result.games.flatMap(g=>g.storeLinks).length,155);

  const index = prior.games.findIndex(g=>g.id===enrichment.gameId);
  assert.ok(index>=0);
  assert.deepEqual(result.games.slice(0,121).filter((_,i)=>i!==index),prior.games.filter((_,i)=>i!==index));
  const old = prior.games[index], updated = result.games[index];
  assert.deepEqual(updated,{...old,sourceId:updated.sourceId,
    externalIds:[...old.externalIds,{provider:"googleplay",id:enrichment.store.id}],
    storeLinks:[...old.storeLinks,{store:"googleplay",url:enrichment.store.url}]});
  const newSource = result.sources.find(s=>s.id===updated.sourceId);
  assert.ok(newSource.attribution.includes(old.sourceId));
  assert.ok(newSource.attribution.includes(enrichment.store.url));
  assert.ok(newSource.attribution.includes("oldid="+enrichment.identityRevision));
  const added = result.games.at(-1);
  assert.equal(added.id,"wikidata:q131438861");
  assert.equal(added.name,"Esoteric Ebb");
  assert.equal(added.kind,"game");
  assert.equal(added.parentId,null);
  assert.deepEqual(added.externalIds,[{provider:"wikidata",id:"Q131438861"},{provider:"steam",id:"2057760"}]);
  assert.deepEqual(added.storeLinks,[{store:"steam",url:"https://store.steampowered.com/app/2057760"}]);
  for(const key of ["description","mechanics","themes","platforms","coop"]) assert.equal(added[key],null);
  for(const game of [updated,added]) for(const {url} of game.storeLinks)
    assert.deepEqual(result.games.filter(g=>g.storeLinks.some(s=>s.url===url)).map(g=>g.id),[game.id]);
  assert.deepEqual(appendReviewedMixedStore(enrichReviewedStore(base,enrichment),batch),result);
  assert.throws(()=>enrichReviewedStore(result,enrichment),/version/);
  const replay = {...batch,snapshotId:"replay-122-regression"};
  assert.deepEqual(screenReviewedBatch(result,replay).readyIndices,[]);
  assert.throws(()=>appendReviewedMixedStore(result,replay));
});
