import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {enrichReviewedAlias} from "../scripts/enrich-reviewed-alias.mjs";
import {validateCatalogSnapshot,resolveCatalogIdentity} from "../src/catalog.js";

const basePath = new URL("../examples/catalog.multistore-125.real.json",import.meta.url);
const receiptPath = new URL("../examples/reviewed-alias-enrichment-2026-12-05.json",import.meta.url);
const base = JSON.parse(readFileSync(basePath,"utf8"));
const receipt = JSON.parse(readFileSync(receiptPath,"utf8"));
test("former name enriches the same game without adding a title or changing stores",()=>{
  const before = JSON.stringify(base);
  const old = validateCatalogSnapshot(base,{requirePublishable:true});
  const result = enrichReviewedAlias(base,receipt);
  assert.equal(JSON.stringify(base),before);
  assert.equal(result.snapshotId,receipt.snapshotId);
  assert.equal(result.games.length,125);
  assert.equal(result.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,124);
  assert.equal(result.games.flatMap(g=>g.storeLinks).length,158);
  const index = old.games.findIndex(g=>g.id===receipt.gameId);
  const prior = old.games[index], next = result.games[index];
  assert.deepEqual(result.games.filter((_,i)=>i!==index),old.games.filter((_,i)=>i!==index));
  assert.deepEqual(next,{...prior,sourceId:next.sourceId,aliases:[receipt.alias.name]});
  assert.equal(next.name,"Golf Club Nostalgia");
  assert.notEqual(next.sourceId,prior.sourceId);
  assert.deepEqual(result.sources.slice(0,-1),old.sources);
  assert.equal(result.sources.length,old.sources.length+1);
  const source = result.sources.at(-1), previous = old.sources.find(s=>s.id===prior.sourceId);
  assert.equal(source.id,next.sourceId);
  assert.deepEqual(source.rights,{...previous.rights,fields:[...previous.rights.fields,"aliases"]});
  assert.ok(source.attribution.startsWith(previous.attribution));
  assert.ok(source.attribution.includes(receipt.alias.reference));
  assert.ok(source.attribution.includes(receipt.alias.name));
  assert.equal(resolveCatalogIdentity(result,"Golf Club: Wasteland"),prior.id);
  assert.equal(resolveCatalogIdentity(old,"Golf Club: Wasteland"),null);
  assert.deepEqual(enrichReviewedAlias(base,receipt),result);
  assert.throws(()=>enrichReviewedAlias(result,receipt),/version/);
  assert.throws(()=>enrichReviewedAlias(result,{...receipt,baseSnapshotId:result.snapshotId,
    snapshotId:"repeat-alias",expectedSourceId:next.sourceId}),/Ambiguous/);
});
test("rejects normalized name, alias, identity, stale source and rights collisions atomically",()=>{
  const before=JSON.stringify(base);
  const other=base.games.find(g=>g.id!==receipt.gameId);
  const aliased=base.games.find(g=>g.aliases.length);
  for (const name of ["Golf Club Nostalgia","Ｇｏｌｆ Club Nostalgia","Golf  Club Nostalgia",other.name,other.id,
    ...(aliased?[aliased.aliases[0]]:[])]) {
    assert.throws(()=>enrichReviewedAlias(base,{...receipt,alias:{...receipt.alias,name}}),/Ambiguous/);
  }
  for(const patch of [{reviewedSameBaseGame:false},{expectedSourceId:"stale"},{rightsBasis:"unknown"},
    {reviewedAt:"2026-02-30"},{snapshotId:base.snapshotId},{gameId:other.id},
    {alias:{...receipt.alias,reference:"https://www.wikidata.org/wiki/Q1"}},
    {alias:{...receipt.alias,name:"bad\nalias"}},{alias:{...receipt.alias,name:"x".repeat(161)}},
    {alias:{...receipt.alias,extra:true}}]) {
    assert.throws(()=>enrichReviewedAlias(base,{...receipt,...patch}));
  }
  assert.equal(JSON.stringify(base),before);
});
test("CLI reproduces an exclusive immutable output and refuses overwrite",()=>{
  const dir=mkdtempSync(join(tmpdir(),"playmancer-alias-"));
  try {
    const output=join(dir,"candidate.json");
    const script=fileURLToPath(new URL("../scripts/enrich-reviewed-alias.mjs",import.meta.url));
    const args=[script,fileURLToPath(basePath),fileURLToPath(receiptPath),output];
    const first=spawnSync(process.execPath,args,{encoding:"utf8"});
    assert.equal(first.status,0,first.stderr);
    const bytes=readFileSync(output,"utf8");
    assert.equal(bytes,JSON.stringify(enrichReviewedAlias(base,receipt),null,2)+"\n");
    const second=spawnSync(process.execPath,args,{encoding:"utf8"});
    assert.equal(second.status,1);
    assert.equal(readFileSync(output,"utf8"),bytes);
  } finally {rmSync(dir,{recursive:true,force:true});}
});
