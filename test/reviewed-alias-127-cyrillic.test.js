import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { enrichReviewedAlias } from "../scripts/enrich-reviewed-alias.mjs";
import { validateCatalogSnapshot, resolveCatalogIdentity } from "../src/catalog.js";
import { matchesRecordedStorefrontUrl } from "../src/demo.js";

const read = name => readFileSync(new URL("../examples/" + name, import.meta.url), "utf8");
const base = JSON.parse(read("catalog.multistore-127.real.json"));
const receipt = JSON.parse(read("reviewed-alias-enrichment-127-cyrillic-2026-12-05.json"));
const target = "wikidata:q110740273";
const russian = "Жизнь и страдания господина Бранте";

test("Cyrillic title enriches only the existing Sir Brante base game", () => {
  const before = JSON.stringify(base);
  const next = enrichReviewedAlias(base, receipt);
  assert.equal(JSON.stringify(base), before);
  assert.equal(JSON.stringify(next, null, 2) + "\n", read("catalog.multistore-127-cyrillic.real.json"));
  assert.deepEqual(validateCatalogSnapshot(next, {requirePublishable:true}), next);
  assert.equal(next.games.length, 127);
  assert.equal(new Set(next.games.map(g=>g.id)).size,127);
  assert.equal(next.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,126);
  const links=next.games.flatMap(g=>g.storeLinks);
  assert.equal(links.length,161);
  assert.equal(new Set(links.map(s=>s.url)).size,161);
  assert.deepEqual(Object.fromEntries(["steam","googleplay","itch"].map(store=>[store,links.filter(s=>s.store===store).length])),{steam:119,googleplay:23,itch:19});
  assert.deepEqual(next.sources.slice(0,-1),base.sources);
  assert.equal(next.sources.length,base.sources.length+1);
  assert.deepEqual(next.games.filter(g=>g.id!==target),base.games.filter(g=>g.id!==target));
  const game=next.games.find(g=>g.id===target), prior=base.games.find(g=>g.id===target);
  assert.deepEqual(game,{...prior,sourceId:game.sourceId,aliases:[russian]});
  assert.notEqual(game.sourceId,prior.sourceId);
  assert.equal(resolveCatalogIdentity(next,russian),target);
  assert.equal(resolveCatalogIdentity(next,russian.toUpperCase()),target);
  assert.equal(resolveCatalogIdentity(base,russian),null);
  const source=next.sources.at(-1),old=base.sources.find(s=>s.id===prior.sourceId);
  assert.equal(source.id,game.sourceId);
  assert.deepEqual(source.rights,{...old.rights,fields:[...old.rights.fields,"aliases"]});
  assert.ok(source.attribution.startsWith(old.attribution));
  assert.ok(source.attribution.includes(russian));
  for (const link of prior.storeLinks) {
    assert.deepEqual(next.games.filter(g=>matchesRecordedStorefrontUrl(g,link.url)).map(g=>g.id),[target]);
  }
  assert.equal(matchesRecordedStorefrontUrl(game,"https://store.steampowered.com/app/1460090"),false);
  assert.equal(resolveCatalogIdentity(next,"Golf Club: Wasteland"),"wikidata:q97212081");
  assert.deepEqual(enrichReviewedAlias(base,receipt),next);
});
test("rejects stale identity, cross-item reference and colliding title",()=>{
  for (const patch of [
    {expectedSourceId:"stale"},
    {alias:{...receipt.alias,reference:"https://www.wikidata.org/wiki/Q16273544"}},
    {alias:{...receipt.alias,name:"Golf Club: Wasteland"}},
    {alias:{...receipt.alias,name:"The Life and Suffering of Sir Brante"}}
  ]) assert.throws(()=>enrichReviewedAlias(base,{...receipt,...patch}));
});
