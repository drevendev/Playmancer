import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readReleaseObservations, gitObservationBlob } from '../scripts/build-observations.mjs';
import { CATALOG_156_ID, CATALOG_156_SHA, OBSERVATIONS_156_SHA, OBSERVATIONS_155_SHA, compareObservations, encodeObservationState, decodeObservationState, prepareObservations } from '../src/observations.js';
const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(new URL('../'+path, import.meta.url));
test('156 candidate binds unchanged observations and rejects mismatched catalog or evidence', async () => {
  const priorBytes = read('examples/catalog.multistore-155.real.json');
  const bytes = read('examples/catalog.multistore-156.real.json');
  const priorCatalog = JSON.parse(priorBytes), catalog = JSON.parse(bytes);
  const a = JSON.parse(read('examples/semantic-tags-reviewed-30.catalog155.v1.json'));
  const b = JSON.parse(read('examples/semantic-tags-reviewed-30.catalog156.v1.json'));
  assert.equal(gitObservationBlob(bytes), CATALOG_156_SHA);
  assert.equal(gitObservationBlob(read('examples/semantic-tags-reviewed-30.catalog156.v1.json')), OBSERVATIONS_156_SHA);
  assert.deepEqual(b,{...a,catalogSnapshotId:CATALOG_156_ID,catalogGitBlobSha1:CATALOG_156_SHA});
  const prior = await readReleaseObservations(root,priorCatalog,priorBytes);
  const model = await readReleaseObservations(root,catalog,bytes);
  assert.equal(model.catalog,CATALOG_156_ID); assert.equal(model.evidence,OBSERVATIONS_156_SHA);
  assert.equal(model.games.length,156); assert.equal(model.observedGames,30); assert.equal(model.factCount,122);
  for (const game of prior.games) assert.deepEqual(model.games.find(g=>g.id===game.id),game);
  for (const game of catalog.games.slice(155)) {
    assert.deepEqual(model.games.find(g=>g.id===game.id),{id:game.id,name:game.name,coverage:'unknown',facts:[]});
    assert.equal(compareObservations(model,prior.games.find(g=>g.facts.length).id,game.id).status,'unknown');
  }
  const state={version:prior.version,catalog:prior.catalog,evidence:prior.evidence,pair:[],query:'',tag:''};
  const hash=encodeObservationState(prior,state);
  assert.deepEqual(decodeObservationState(prior,hash),state);
  assert.throws(()=>decodeObservationState(model,hash));
  assert.throws(()=>prepareObservations(catalog,b,OBSERVATIONS_155_SHA),/revision mismatch/);
  assert.throws(()=>prepareObservations(priorCatalog,a,OBSERVATIONS_156_SHA),/revision mismatch/);
  await assert.rejects(readReleaseObservations(root,catalog,Buffer.concat([bytes,Buffer.from(' ')])),/blob mismatch/);
});
