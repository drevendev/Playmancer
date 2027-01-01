import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { buildBridgePreview, bridgeCatalogWithinLimit } from '../src/bridge-preview.js';
const load=n=>JSON.parse(readFileSync(new URL('../examples/catalog.multistore-'+n+'.real.json',import.meta.url),'utf8'));
const run=(s,extra={})=>buildBridgePreview({catalog:s.games,snapshotId:s.snapshotId,
  startId:'wikidata:q23013817',endId:'wikidata:q332697',maxHops:3,minSimilarity:.05,...extra});
const pairs=n=>n*(n-1)/2;
const total=r=>Object.values(r.pair_evidence).reduce((a,b)=>a+b,0);
const unknown=i=>({id:'scale:g'+i,mechanics:null,themes:null,platforms:null,coop:null});
test('252 reviewed profiles restore 249 route and retain unknown pairs',()=>{
  const prior=load(249),current=load(252),a=run(prior),b=run(current);
  assert.equal(current.games.filter(g=>g.mechanics!==null||g.themes!==null).length,36);
  assert.equal(a.status,'route');assert.equal(b.status,'route');
  for(const key of ['nodes','steps','hops','edge_count','total_cost','route_method_version'])
    assert.deepEqual(b[key],a[key]);
  assert.equal(b.eligible_count,252);assert.equal(total(b),pairs(252));
  assert.equal(b.pair_evidence.insufficient-a.pair_evidence.insufficient,pairs(252)-pairs(249));
  const strict=run(current,{platform:'android'});
  assert.equal(strict.status,'unavailable-endpoint');assert.equal(strict.reason,'unknown');
  assert.equal(run(current,{excluded:['wikidata:q23013817']}).reason,'excluded');
});
test('1,000/2,000 sparse synthetic records retain full diagnostics; dense input rejects',()=>{
  const base=[{id:'scale:a',mechanics:['x'],themes:null,platforms:['linux'],coop:true},
    {id:'scale:b',mechanics:['x'],themes:null,platforms:['linux'],coop:true}];
  const go=(catalog,extra={})=>buildBridgePreview({catalog,snapshotId:'sparse-bridge-fixture',
    startId:'scale:a',endId:'scale:b',...extra});
  const baseline=go(base);
  for(const n of [1000,2000]){
    const games=[...base,...Array.from({length:n-2},(_,i)=>unknown(i))];
    assert.equal(bridgeCatalogWithinLimit(games),true);
    const actual=go(games);
    assert.deepEqual(actual.nodes,baseline.nodes);assert.deepEqual(actual.steps,baseline.steps);
    assert.equal(actual.eligible_count,n);
    assert.deepEqual(actual.pair_evidence,{insufficient:pairs(n)-1,zero_support:0,below_threshold:0,connected:1});
    const strict=go(games,{platform:'linux',coopOnly:true});
    assert.equal(strict.eligibility.unknown,n-2);assert.equal(strict.eligible_count,2);
    const missing=go(games,{endId:'scale:g0'});
    assert.equal(missing.status,'no-route');assert.equal(total(missing),pairs(n));
    assert.throws(()=>go([...games.slice(0,-1),games[0]]),/duplicate game ID/);
  }
  const dense=Array.from({length:251},(_,i)=>({...base[0],id:'scale:d'+i}));
  assert.equal(bridgeCatalogWithinLimit(dense),false);
  assert.throws(()=>go(dense),/250 with recorded/);
  assert.equal(bridgeCatalogWithinLimit(Array.from({length:2001},(_,i)=>unknown(i))),false);
  assert.equal(bridgeCatalogWithinLimit(dense.map(g=>({...g,mechanics:[]}))),false);
});
