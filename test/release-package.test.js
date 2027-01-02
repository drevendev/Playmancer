import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtemp, readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { linkObservationExplorer } from '../scripts/build-observations.mjs';
import { prepareObservations, OBSERVATIONS_267_SHA } from '../src/observations.js';
import { addBasketLibrary, BASKET_LIBRARY_CSS } from '../scripts/build-basket-library.mjs';
import { appendToSealedStylesheet } from '../scripts/stylesheet-integrity.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
test('production adds explicit tools without changing player scoring/worker bytes; all assets remain strictly validated', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'playmancer-release-test-'));
  t.after(() => rm(dir, { recursive:true, force:true }));
  const base = join(dir,'base'), release = join(dir,'release');
  const run = args => execFileSync(process.execPath,args,{cwd:root,stdio:'pipe'});
  run(['scripts/build-demo.mjs',base,'--catalog','examples/catalog.multistore-267.real.json']);
  run(['scripts/build-release.mjs',release]);
  assert.deepEqual((await readdir(release)).sort(), ['.nojekyll','bridge-worker.js','index.html','observations.html','player.css']);
  for (const file of ['.nojekyll','bridge-worker.js'])
    assert.deepEqual(await readFile(join(release,file)), await readFile(join(base,file)),
      `${file} must remain byte-identical to the validated player build`);
  const baseCss = await readFile(join(base,'player.css'),'utf8');
  const baseIndex = await readFile(join(base,'index.html'),'utf8');
  assert.equal(await readFile(join(release,'player.css'),'utf8'),
    appendToSealedStylesheet(baseCss, BASKET_LIBRARY_CSS));
  assert.throws(() => appendToSealedStylesheet(baseCss.slice(0,150), BASKET_LIBRARY_CSS),
    /Missing or corrupt stylesheet seal/);
  const catalog = JSON.parse(await readFile(join(root,'examples/catalog.multistore-267.real.json'),'utf8'));
  const observations = JSON.parse(await readFile(join(root,'examples/semantic-tags-reviewed-30.catalog267.v1.json'),'utf8'));
  const pinnedPositiveFacts = prepareObservations(catalog, observations, OBSERVATIONS_267_SHA);
  assert.equal(await readFile(join(release,'index.html'),'utf8'),
    await addBasketLibrary(root, linkObservationExplorer(baseIndex, pinnedPositiveFacts)));
  const files = ['.nojekyll','bridge-worker.js','index.html','observations.html','player.css'];
  const firstBuild = await Promise.all(files.map(file => readFile(join(release,file))));
  run(['scripts/build-release.mjs',release]);
  for (const [i, file] of files.entries())
    assert.deepEqual(await readFile(join(release,file)), firstBuild[i],
      `${file} must rebuild deterministically`);
  // The public default must match the explicitly pinned 267 release byte-for-byte.
  const explicit = join(dir,'explicit267');
  run(['scripts/build-release.mjs',explicit,'--candidate-267']);
  for (const file of files) assert.deepEqual(await readFile(join(release,file)), await readFile(join(explicit,file)), file);
  for (const count of [54,58,62,66,70,74,78,84,87,90,95,101,104,107,110,112,115,116,119,121,122,125,127,'127-cyrillic',129,131,133,134,135,137,138,140,142,144,146,148,150,151,152,155,156,157,158,159,161,162,166,168,171,174,175,177,178,181,182,183,185,186,187,189,190,191,192,194,195,196,198,200,201,203,204,206,207,208,209,210,212,213,214,216,218,220,221,223,225,235,241,246,249,252,256,260,264]) {
    const historical = join(dir,`historical${count}`), flag = `--candidate-${count}`;
    run(['scripts/build-release.mjs',historical,flag]);
    const old = spawnSync('python3',['scripts/release-preflight.py',historical,flag],{cwd:root,encoding:'utf8'});
    assert.equal(old.status,0,old.stdout+old.stderr);
    assert.notEqual(spawnSync('python3',['scripts/release-preflight.py',historical],{cwd:root,encoding:'utf8'}).status,0,
      `historical ${count} cannot pass the new default release gate`);
  }
  const first = await readFile(join(release,'observations.html'),'utf8');
  const check = () => spawnSync('python3',['scripts/release-preflight.py',release],{cwd:root,encoding:'utf8'});
  const valid = check(); assert.equal(valid.status,0,valid.stdout+valid.stderr);
  await writeFile(join(release,'observations.html'),first.replace('name="playmancer-revision"','name="incorrect-revision"'));
  assert.notEqual(check().status,0,'mismatched explorer revision must reject publication');
  await writeFile(join(release,'observations.html'),first);
  const firstCss = await readFile(join(release,'player.css'),'utf8');
  await writeFile(join(release,'player.css'), firstCss + '\n@import url("https://example.invalid/unapproved.css");\n');
  assert.notEqual(check().status,0,'external stylesheet references must reject publication');
  await writeFile(join(release,'player.css'), firstCss);
  await writeFile(join(release,'player.css'), firstCss.slice(0,150));
  assert.notEqual(check().status,0,'long truncated stylesheet must reject publication');
  await writeFile(join(release,'player.css'), firstCss.replace('.basket-library', '.basket-librarX'));
  assert.notEqual(check().status,0,'interior CSS corruption must reject publication');
  await writeFile(join(release,'player.css'), firstCss);
  await writeFile(join(release,'unapproved.json'),'{}');
  assert.notEqual(check().status,0,'unapproved public assets must reject publication');
});
