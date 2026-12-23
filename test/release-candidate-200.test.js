import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readReleaseObservations, gitObservationBlob } from '../scripts/build-observations.mjs';
import { CATALOG_200_ID, CATALOG_200_SHA, OBSERVATIONS_200_SHA, OBSERVATIONS_198_SHA, compareObservations, encodeObservationState, decodeObservationState, prepareObservations } from '../src/observations.js';
const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(new URL('../'+path, import.meta.url));
test('200 candidate binds unchanged observations and rejects mismatched catalog or evidence', async () => {
  const priorBytes = read('examples/catalog.multistore-198.real.json');
  const bytes = read('examples/catalog.multistore-200.real.json');
  const priorCatalog = JSON.parse(priorBytes), catalog = JSON.parse(bytes);
  const a = JSON.parse(read('examples/semantic-tags-reviewed-30.catalog198.v1.json'));
  const b = JSON.parse(read('examples/semantic-tags-reviewed-30.catalog200.v1.json'));
  assert.equal(gitObservationBlob(bytes), CATALOG_200_SHA);
  assert.equal(gitObservationBlob(read('examples/semantic-tags-reviewed-30.catalog200.v1.json')), OBSERVATIONS_200_SHA);
  assert.deepEqual(b,{...a,catalogSnapshotId:CATALOG_200_ID,catalogGitBlobSha1:CATALOG_200_SHA});
  const prior = await readReleaseObservations(root,priorCatalog,priorBytes);
  const model = await readReleaseObservations(root,catalog,bytes);
  assert.equal(model.catalog,CATALOG_200_ID); assert.equal(model.evidence,OBSERVATIONS_200_SHA);
  assert.equal(model.games.length,200); assert.equal(model.observedGames,30); assert.equal(model.factCount,122);
  for (const game of prior.games) assert.deepEqual(model.games.find(g=>g.id===game.id),game);
  for (const game of catalog.games.slice(198)) {
    assert.deepEqual(model.games.find(g=>g.id===game.id),{id:game.id,name:game.name,coverage:'unknown',facts:[]});
    assert.equal(compareObservations(model,prior.games.find(g=>g.facts.length).id,game.id).status,'unknown');
  }
  const state={version:prior.version,catalog:prior.catalog,evidence:prior.evidence,pair:[],query:'',tag:''};
  const hash=encodeObservationState(prior,state);
  assert.deepEqual(decodeObservationState(prior,hash),state);
  assert.throws(()=>decodeObservationState(model,hash));
  assert.throws(()=>prepareObservations(catalog,b,OBSERVATIONS_198_SHA),/revision mismatch/);
  assert.throws(()=>prepareObservations(priorCatalog,a,OBSERVATIONS_200_SHA),/revision mismatch/);
  await assert.rejects(readReleaseObservations(root,catalog,Buffer.concat([bytes,Buffer.from(' ')])),/blob mismatch/);
});
