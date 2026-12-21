import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync, writeFileSync, truncateSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { screenReviewedBatch, MAX_SCREEN_ROWS, MAX_SCREEN_BASE_BYTES, MAX_SCREEN_BATCH_BYTES } from "../scripts/screen-reviewed-batch.mjs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";

const read = file => JSON.parse(readFileSync(new URL("../examples/" + file, import.meta.url)));
const base = read("catalog.multistore-74.real.json");
const batch = read("reviewed-mixed-batch-2026-11-29.json");
const published = read("catalog.multistore-78.real.json");
const [coral, rocksmith, morrowind, tycoon] = batch.games;

test("screen exact reviewed 74 to 78 tranche without changing its bytes", () => {
  const inputs = JSON.stringify([base,batch]);
  const report = screenReviewedBatch(base,batch);
  assert.deepEqual(report.readyIndices,[0,1,2,3]);
  assert.equal(report.proposedCount,78);
  assert.equal(report.baseCount,74);
  assert.deepEqual(appendReviewedMixedStore(base,batch),published);
  assert.deepEqual(report,screenReviewedBatch(base,batch));
  assert.equal(JSON.stringify([base,batch]),inputs);
});

test("quarantine both sides of title, redirect and storefront collisions", () => {
  for (const duplicate of [
    {...rocksmith,name:coral.name.toUpperCase()},
    {...rocksmith,identity:{...rocksmith.identity,redirectQids:[coral.identity.id]}},
    {...rocksmith,stores:coral.stores},
    coral
  ]) {
    for (const games of [[coral,duplicate,tycoon],[duplicate,coral,tycoon]]) {
      const report = screenReviewedBatch(base,{...batch,games});
      assert.deepEqual(report.rows.map(row=>row.status),["conflict","conflict","structurally-ready"]);
      assert.deepEqual(report.readyIndices,[2]);
      assert.ok(report.rows[0].conflicts.every(conflict=>conflict.with.includes(1)));
      assert.equal(report.proposedCount,75);
    }
  }
});

test("quarantine aliases that shadow another incoming canonical ID", () => {
  const collision = {...rocksmith, reviewedAliases:[{
    name:"WIKIDATA:" + coral.identity.id,
    reference:rocksmith.identity.reference
  }]};
  for (const games of [[coral,collision,tycoon],[collision,coral,tycoon]]) {
    const input = {...batch,games};
    assert.throws(() => appendReviewedMixedStore(base,input), /Ambiguous alias/);
    const report = screenReviewedBatch(base,input);
    assert.deepEqual(report.rows.map(row=>row.status),["conflict","conflict","structurally-ready"]);
    assert.deepEqual(report.readyIndices,[2]);
    assert.equal(report.proposedCount,75);
    for (const [index,other] of [[0,1],[1,0]]) {
      assert.ok(report.rows[index].conflicts.some(conflict =>
        conflict.key[0] === "identity-token" && conflict.with.includes(other)));
    }
    assert.equal(appendReviewedMixedStore(base,{...batch,games:[tycoon]}).games.length,75);
  }
});

test("block malformed rows independently and never treat replay as growth", () => {
  const report = screenReviewedBatch(base,{...batch,games:[
    {...coral,reviewedBaseGame:false}, {...rocksmith,privateNote:"not a receipt field"},
    {...morrowind,stores:[]}, tycoon
  ]});
  assert.deepEqual(report.rows.map(row=>row.status),["blocked","blocked","blocked","structurally-ready"]);
  assert.deepEqual(report.readyIndices,[3]);
  assert.equal(report.proposedCount,75);
  const replay = screenReviewedBatch(published,{...batch,snapshotId:"screen-replay-only"});
  assert.deepEqual(replay.readyIndices,[]);
  assert.equal(replay.proposedCount,78);
  assert.ok(replay.rows.every(row=>row.status==="blocked"));
  assert.throws(()=>screenReviewedBatch(published,batch));
});

test("clean 50-row screening retains receipt order and strict combined output", () => {
  // Fictional test receipts only; never catalog admissions or source evidence.
  const games = Array.from({length:MAX_SCREEN_ROWS}, (_,i) => {
    const n = 9000000000 + MAX_SCREEN_ROWS - 1 - i;
    const qid = "Q" + n, url = "https://store.steampowered.com/app/" + n;
    return {
      identity:{provider:"wikidata",id:qid,reference:"https://www.wikidata.org/wiki/"+qid,redirectQids:[]},
      name:"Fictional scale test "+n, reviewedBaseGame:true, releaseEvidence:url,
      stores:[{store:"steam",id:String(n),url}]
    };
  });
  const latest = read("catalog.multistore-194.real.json");
  for (const ordered of [games,[...games].reverse()]) {
    const input = {...batch,snapshotId:"screen-scale-fixture",games:ordered};
    const before = JSON.stringify([latest,input]);
    const combined = appendReviewedMixedStore(latest,input);
    const report = screenReviewedBatch(latest,input);
    const ids = ordered.map(row => "wikidata:"+row.identity.id.toLowerCase());
    assert.deepEqual(report.rows,ids.map((id,index)=>({index,status:"structurally-ready",id,conflicts:[]})));
    assert.deepEqual(report.readyIndices,ordered.map((_,i)=>i));
    assert.equal(report.baseCount,194);
    assert.equal(report.proposedCount,244);
    assert.deepEqual(combined.games.slice(194).map(g=>g.id),[...ids].sort());
    assert.deepEqual(combined.games.slice(0,194),latest.games);
    assert.equal(JSON.stringify([latest,input]),before);
  }
  const mixed = {...batch,snapshotId:"screen-scale-fixture",games:[
    games[0],games[0],{...games[2],reviewedBaseGame:false},...games.slice(3)
  ]};
  const report = screenReviewedBatch(latest,mixed);
  assert.deepEqual(report.rows.slice(0,3).map(row=>row.status),["conflict","conflict","blocked"]);
  assert.deepEqual(report.readyIndices,Array.from({length:47},(_,i)=>i+3));
  assert.equal(report.proposedCount,241);
  assert.equal(appendReviewedMixedStore(latest,{...mixed,games:games.slice(3)}).games.length,241);
});

test("envelope and bounded screening fail closed", () => {
  for (const bad of [
    {...batch,games:[]},
    {...batch,games:Array(MAX_SCREEN_ROWS+1).fill(coral)},
    {...batch,rightsBasis:"api-access"},
    {...batch,reviewedAt:"2026-02-30"},
    {...batch,privateNote:"unexpected"}
  ]) assert.throws(()=>screenReviewedBatch(base,bad));
});

test("CLI distinguishes ready, mixed and invalid bounded inputs", t => {
  const dir = mkdtempSync(join(tmpdir(), "playmancer-screen-cli-"));
  t.after(() => rmSync(dir,{recursive:true,force:true}));
  const basePath = join(dir,"base.json"), batchPath = join(dir,"batch.json");
  const cli = fileURLToPath(new URL("../scripts/screen-reviewed-batch.mjs", import.meta.url));
  const run = () => spawnSync(process.execPath,[cli,basePath,batchPath],{encoding:"utf8",timeout:10000});
  writeFileSync(basePath,JSON.stringify(base));
  writeFileSync(batchPath,JSON.stringify(batch));
  let result = run();
  assert.equal(result.status,0,result.stderr);
  assert.deepEqual(JSON.parse(result.stdout).readyIndices,[0,1,2,3]);
  writeFileSync(batchPath,JSON.stringify({...batch,games:[{...coral,reviewedBaseGame:false},tycoon]}));
  result = run();
  assert.equal(result.status,2,result.stderr);
  assert.deepEqual(JSON.parse(result.stdout).readyIndices,[1]);
  writeFileSync(batchPath,JSON.stringify({...batch,games:[]}));
  result = run();
  assert.equal(result.status,1,result.stderr);
  assert.equal(result.stdout,"");
  writeFileSync(batchPath,"{");
  truncateSync(batchPath,MAX_SCREEN_BATCH_BYTES+1);
  result = run();
  assert.equal(result.status,1,result.stderr);
  assert.match(result.stderr,/Reviewed batch exceeds .* byte limit/);
  assert.equal(result.stdout,"");
  writeFileSync(batchPath,JSON.stringify(batch));
  truncateSync(basePath,MAX_SCREEN_BASE_BYTES+1);
  result = run();
  assert.equal(result.status,1,result.stderr);
  assert.match(result.stderr,/Base snapshot exceeds .* byte limit/);
  assert.equal(result.stdout,"");
});
