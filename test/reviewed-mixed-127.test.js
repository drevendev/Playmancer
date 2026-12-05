import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { enrichReviewedAlias } from "../scripts/enrich-reviewed-alias.mjs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";

const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");
test("127 reviewed candidate reproducibly carries one alias and two new canonical games", () => {
  const base = JSON.parse(read("catalog.multistore-125.real.json"));
  const alias = JSON.parse(read("reviewed-alias-enrichment-2026-12-05.json"));
  const batch = JSON.parse(read("reviewed-mixed-batch-127-2026-12-05.json"));
  const before = JSON.stringify(base);
  const enriched = enrichReviewedAlias(base, alias);
  const next = appendReviewedMixedStore(enriched, batch);
  assert.equal(JSON.stringify(base), before);
  assert.equal(JSON.stringify(next, null, 2) + "\n", read("catalog.multistore-127.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next, {requirePublishable:true}), next);
  assert.deepEqual(next.games.slice(0,125), enriched.games);
  assert.deepEqual(next.sources.slice(0,80), base.sources);
  assert.equal(next.sources.length, 83);
  assert.equal(next.games.length, 127);
  assert.equal(new Set(next.games.map(g=>g.id)).size,127);
  assert.equal(next.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,126);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,161);
  assert.equal(new Set(links.map(s=>s.url)).size,161);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store=>[store,links.filter(s=>s.store===store).length])),{steam:119,googleplay:23,itch:19});
  assert.equal(resolveCatalogIdentity(next,"Golf Club: Wasteland"),"wikidata:q97212081");
  assert.equal(resolveCatalogIdentity(base,"Golf Club: Wasteland"),null);
  const golf=next.games.find(g=>g.id===alias.gameId);
  assert.deepEqual(golf,{...base.games.find(g=>g.id===alias.gameId),aliases:[alias.alias.name],sourceId:golf.sourceId});
  for (const row of batch.games) {
    const game=next.games.find(g=>g.id==="wikidata:"+row.identity.id.toLowerCase());
    assert.equal(game.name,row.name);
    assert.deepEqual(game.storeLinks,row.stores.map(({store,url})=>({store,url})));
    for (const field of ["description","mechanics","themes","platforms","coop"]) assert.equal(game[field],null);
  }
  assert.throws(()=>appendReviewedMixedStore(next,batch));
});
