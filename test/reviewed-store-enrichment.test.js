import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync, mkdtempSync, rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {enrichReviewedStore} from "../scripts/enrich-reviewed-store.mjs";
import {validateCatalogSnapshot} from "../src/catalog.js";

const basePath = new URL("../examples/catalog.multistore-121.real.json",import.meta.url);
const receiptPath = new URL("../examples/reviewed-store-enrichment-2026-12-04.json",import.meta.url);
const base = JSON.parse(readFileSync(basePath,"utf8"));
const receipt = JSON.parse(readFileSync(receiptPath,"utf8"));
const count = (catalog,store) => catalog.games.filter(g=>g.storeLinks.some(s=>s.store===store)).length;
test("reviewed enrichment adds exactly one Google Play destination to the same 121-game catalog",()=>{
  const before = JSON.stringify(base);
  const old = validateCatalogSnapshot(base,{requirePublishable:true});
  const result = enrichReviewedStore(base,receipt);
  assert.equal(JSON.stringify(base),before);
  assert.equal(result.snapshotId,receipt.snapshotId);
  assert.equal(result.games.length,121);
  assert.equal(result.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,120);
  assert.deepEqual(result.games.map(g=>g.id),old.games.map(g=>g.id));
  const index = old.games.findIndex(g=>g.id===receipt.gameId);
  const prior = old.games[index], next = result.games[index];
  assert.deepEqual(result.games.filter((_,i)=>i!==index),old.games.filter((_,i)=>i!==index));
  assert.deepEqual(next,{...prior,sourceId:next.sourceId,
    externalIds:[...prior.externalIds,{provider:"googleplay",id:receipt.store.id}],
    storeLinks:[...prior.storeLinks,{store:"googleplay",url:receipt.store.url}]});
  assert.equal(next.name,"Everlasting Summer");
  assert.notEqual(next.sourceId,prior.sourceId);
  assert.deepEqual(result.sources.slice(0,-1),old.sources);
  assert.equal(result.sources.length,old.sources.length+1);
  const source = result.sources.at(-1);
  const previous = old.sources.find(s=>s.id===prior.sourceId);
  assert.equal(source.id,next.sourceId);
  assert.deepEqual(source.rights,previous.rights);
  assert.ok(source.attribution.startsWith(previous.attribution));
  assert.ok(source.attribution.includes(receipt.store.url));
  assert.ok(source.attribution.includes("oldid="+receipt.identityRevision));
  assert.deepEqual([count(result,"steam"),count(result,"googleplay"),count(result,"itch")],[113,23,18]);
  assert.equal(result.games.flatMap(g=>g.storeLinks).length,154);
  for(const url of next.storeLinks.map(s=>s.url))
    assert.deepEqual(result.games.filter(g=>g.storeLinks.some(s=>s.url===url)).map(g=>g.id),[prior.id]);
  assert.deepEqual(enrichReviewedStore(base,receipt),result);
  assert.throws(()=>enrichReviewedStore(result,receipt),/version/);
  assert.throws(()=>enrichReviewedStore(result,{...receipt,baseSnapshotId:result.snapshotId,
    snapshotId:"repeat-enrichment",expectedSourceId:next.sourceId}),/already recorded/);
});
test("enrichment rejects stale, ambiguous, unreviewed and noncanonical requests atomically",()=>{
  const other = base.games.find(g=>g.id!==receipt.gameId&&g.storeLinks.some(s=>s.store==="googleplay"));
  const link = other.storeLinks.find(s=>s.store==="googleplay");
  const id = other.externalIds.find(e=>e.provider==="googleplay").id;
  for(const change of [
    {reviewedSameBaseGame:false},{baseSnapshotId:"wrong"},{snapshotId:base.snapshotId},
    {expectedSourceId:"wrong"},{gameId:"wikidata:q0"},{identityRevision:"not-a-revision"},
    {reviewedAt:"2026-02-31"},{rightsBasis:"unknown"},{unexpected:true},
    {store:{...receipt.store,url:receipt.store.url+"&ref=tracking"}},
    {store:{...receipt.store,id:"com.example.different"}},
    {store:{store:"googleplay",id,url:link.url}},
    {store:{store:"steam",id:"331470",url:"https://store.steampowered.com/app/331470"}}
  ]) {
    const before = JSON.stringify(base);
    assert.throws(()=>enrichReviewedStore(base,{...receipt,...change}));
    assert.equal(JSON.stringify(base),before);
  }
  const old = base.games.find(g=>g.id===receipt.gameId);
  const changed = structuredClone(base);
  changed.sources.find(s=>s.id===old.sourceId).rights.reference="https://example.invalid/";
  assert.throws(()=>enrichReviewedStore(changed,receipt),/Unsupported prior/);
});
test("CLI reproduces bytes and refuses to overwrite an existing output",()=>{
  const dir=mkdtempSync(join(tmpdir(),"playmancer-enrich-"));
  try {
    const out=join(dir,"next.json");
    const run=()=>spawnSync(process.execPath,[fileURLToPath(new URL("../scripts/enrich-reviewed-store.mjs",import.meta.url)),
      fileURLToPath(basePath),fileURLToPath(receiptPath),out],{encoding:"utf8"});
    const first=run();
    assert.equal(first.status,0,first.stderr);
    const bytes=readFileSync(out,"utf8");
    assert.equal(bytes,JSON.stringify(enrichReviewedStore(base,receipt),null,2)+"\n");
    assert.equal(JSON.parse(first.stdout).addedStoreLinks,1);
    assert.equal(run().status,1);
    assert.equal(readFileSync(out,"utf8"),bytes);
  } finally {rmSync(dir,{recursive:true,force:true});}
});
