import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { buildObservationPage, linkObservationExplorer, gitObservationBlob, readReleaseObservations } from '../scripts/build-observations.mjs';
import { REVIEWED_CATALOG_SHA, REVIEWED_OBSERVATIONS_SHA, prepareObservations,
  compareObservations, searchObservations, encodeObservationState, decodeObservationState } from '../src/observations.js';
const root = fileURLToPath(new URL('../', import.meta.url));
const raw = await readFile(join(root, 'examples/catalog.multistore-30.real.json'));
const catalog = JSON.parse(raw);
const revision = 'a'.repeat(40);
test('exact source fingerprints bind the dated projection to the unchanged catalog', async () => {
  assert.equal(gitObservationBlob(raw), REVIEWED_CATALOG_SHA);
  assert.equal(gitObservationBlob(await readFile(join(root, 'examples/semantic-tags-reviewed-29.v1.json'))), REVIEWED_OBSERVATIONS_SHA);
});
test('page is deterministic, compiled, versioned, bounded and self-contained', async () => {
  const a = await buildObservationPage(root, catalog, raw, revision);
  assert.equal(a, await buildObservationPage(root, catalog, raw, revision));
  assert.ok(Buffer.byteLength(a) < 100000);
  assert.ok(a.includes(`name="playmancer-revision" content="${revision}"`));
  assert.ok(a.includes(REVIEWED_OBSERVATIONS_SHA));
  assert.ok(a.includes('No tracking, accounts, live data requests'));
  assert.ok(!/<script[^>]+src=|<link[^>]+href=|<img\b/i.test(a));
  assert.ok(!/@import\b|url\s*\(/i.test(a.match(/<style>([\s\S]*?)<\/style>/)[1]));
  assert.ok(!/\bfetch\s*\(|XMLHttpRequest\s*\(|sendBeacon\s*\(/.test(a));
  assert.ok(!a.includes('"weight":0.25'));
});
test('other catalog versions receive no misattributed observation page', async () => {
  assert.equal(await buildObservationPage(root, {...catalog, snapshotId:'synthetic'}, null, revision), null);
});
test('changed catalog bytes or malformed publication revision fail before publication', async () => {
  await assert.rejects(buildObservationPage(root, catalog, Buffer.concat([raw,Buffer.from(' ')]), revision), /blob mismatch/);
  await assert.rejects(buildObservationPage(root, catalog, raw, 'bad-revision'), /Invalid.*revision/);
});
test('changed current observations fail closed', async t => {
  const path = await mkdtemp(join(tmpdir(), 'playmancer-observation-test-'));
  t.after(() => rm(path, {recursive:true,force:true}));
  await mkdir(join(path,'examples'));
  const data = await readFile(join(root,'examples/semantic-tags-reviewed-29.v1.json'));
  await writeFile(join(path,'examples/semantic-tags-reviewed-29.v1.json'), Buffer.concat([data,Buffer.from(' ')]));
  await assert.rejects(buildObservationPage(path,catalog,raw,revision), /observation blob mismatch/);
});
test('pinned player teaser includes only positive labels and never upgrades partial facts to fit', async () => {
  const reviewed = JSON.parse(await readFile(join(root, 'examples/semantic-tags-reviewed-29.v1.json'), 'utf8'));
  const model = prepareObservations(catalog, reviewed);
  const marker = '<div class="section"><label for="mode">';
  const html = linkObservationExplorer('<main>' + marker + '</main>', model);
  const match = html.match(/<script id="inline-gameplay-facts" type="application\/json">([^<]+)<\/script>/);
  assert.ok(match, 'one embedded, non-executable JSON source');
  const data = JSON.parse(match[1]);
  assert.equal(data.catalog, catalog.snapshotId);
  assert.equal(data.evidence, REVIEWED_OBSERVATIONS_SHA);
  assert.equal(data.version, model.version);
  assert.equal(data.games.length, 29);
  assert.ok(Buffer.byteLength(match[1]) <= 20000);
  assert.ok(!match[1].includes('"weight"'));
  assert.ok(!match[1].includes('"source"'));
  assert.ok(!match[1].includes('https://'));
  const factorio = data.games.find(game => game.id === 'wikidata:q16972008');
  const terraria = data.games.find(game => game.id === 'wikidata:q332697');
  assert.ok(factorio.facts.some(tag => tag.id === 'mechanic:building' &&
    terraria.facts.some(other => other.id === tag.id)));
  assert.ok(!data.games.some(game => game.id === 'dreven:devmatch'),
    'unreviewed game must never acquire invented labels');
  assert.throws(() => linkObservationExplorer(marker,
    { ...model, evidence: '0'.repeat(40) }), /revision mismatch/);
});

test('main entry is explicit, isolated and does not replace basket share state', () => {
  const marker = '<div class="section"><label for="mode">';
  const linked = linkObservationExplorer('<main>'+marker+'Recommendation mode</label></main>');
  assert.ok(linked.includes('href="./observations.html" target="_blank" rel="noopener noreferrer"'));
  assert.ok(linked.includes(marker));
  assert.throws(() => linkObservationExplorer('missing'));
  assert.throws(() => linkObservationExplorer(marker+marker));
});

test('189, 190, 191, 192, 194, 195, 196, 198, 200, 201, 203, 204, 206, 207, 208, 209, 210, 212, 213, 214, 216, 218, 220, 221, 223, 225, 235, 241, 246, 249, 252, 256, 260, 264 and 267 release explorers omit build-only bindings and keep the exact runtime model and link semantics', async () => {
  for (const count of [189, 190, 191, 192, 194, 195, 196, 198, 200, 201, 203, 204, 206, 207, 208, 209, 210, 212, 213, 214, 216, 218, 220, 221, 223, 225, 235, 241, 246, 249, 252, 256, 260, 264, 267]) {
    const bytes = await readFile(join(root, `examples/catalog.multistore-${count}.real.json`));
    const input = JSON.parse(bytes);
    const model = await readReleaseObservations(root, input, bytes);
    const page = await buildObservationPage(root, input, bytes, revision);
    assert.ok(Buffer.byteLength(page) < (count <= 250 ? 100000 : 200000));
    assert.equal(page, await buildObservationPage(root, input, bytes, revision));
    assert.doesNotMatch(page, /\b(?:prepareObservations|REVIEWED_CATALOG_SHA|CATALOG_190_SHA|CATALOG_191_SHA|CATALOG_192_SHA|CATALOG_194_SHA|CATALOG_195_SHA|CATALOG_196_SHA|CATALOG_198_SHA|CATALOG_200_SHA|CATALOG_201_SHA|CATALOG_203_SHA|CATALOG_204_SHA|CATALOG_206_SHA|CATALOG_207_SHA|CATALOG_208_SHA|CATALOG_209_SHA|CATALOG_210_SHA|CATALOG_212_SHA|CATALOG_213_SHA|CATALOG_214_SHA|CATALOG_216_SHA|CATALOG_218_SHA|CATALOG_220_SHA|CATALOG_221_SHA|CATALOG_223_SHA|CATALOG_225_SHA|CATALOG_235_SHA|CATALOG_241_SHA|CATALOG_246_SHA|CATALOG_249_SHA|CATALOG_252_SHA|CATALOG_256_SHA|CATALOG_260_SHA|CATALOG_264_SHA|CATALOG_267_SHA)\b/);
    const embedded = JSON.parse(page.match(/^const OBSERVATION_DATA = (.+);$/m)[1]);
    assert.deepEqual(embedded, model);
    assert.equal(embedded.games.length, count);
    assert.equal(embedded.observedGames, 30);
    assert.equal(embedded.factCount, 122);
    const core = page.match(/<script type="module">\n([\s\S]*?)\nconst OBSERVATION_DATA = /)[1];
    const runtime = runInNewContext(core + '\n({ compareObservations, searchObservations, encodeObservationState, decodeObservationState })');
    const late = count === 267 ? model.games.find(game => game.name === 'Moonlit Falls') : count === 264 ? model.games.find(game => game.name === 'Sunchaser') : count === 260 ? model.games.find(game => game.name === 'Yollen') : count === 256 ? model.games.find(game => game.name === 'Wizard And Minion Idle') : count === 252 ? model.games.find(game => game.name === 'Idle Superpowers') : count === 249 ? model.games.find(game => game.name === 'IdleOn - The Incremental MMO') : count === 246 ? model.games.find(game => game.name === 'Time Warpers') : count === 241 ? model.games.find(game => game.name === 'Revolution Idle') : count === 235 ? model.games.find(game => game.name === 'Trimps') : count === 225 ? model.games.find(game => game.name === 'Christmas Stampedeer') : count === 223 ? model.games.find(game => game.name === 'Alba: A Wildlife Adventure') : count === 221 ? model.games.find(game => game.name === 'Harmony: The Fall of Reverie') : count === 220 ? model.games.find(game => game.name === 'Open Hexagon') : count === 218 ? model.games.find(game => game.name === 'Enter the Gungeon') : count === 216 ? model.games.find(game => game.name === 'Age of Mythology: Retold') : count === 214 ? model.games.find(game => game.name === 'Age of Empires III: Definitive Edition') : count === 213 ? model.games.find(game => game.name === 'Age of Empires II: Definitive Edition') : count === 212 ? model.games.find(game => game.name === 'Half-Life') : count === 210 ? model.games.find(game => game.name === 'Knights of Honor') : count === 209 ? model.games.find(game => game.name === 'Knights of Honor II: Sovereign') : count === 208 ? model.games.find(game => game.name === "Sid Meier's Civilization IV") : count === 207 ? model.games.find(game => game.name === 'Pyre') : count === 206 ? model.games.find(game => game.name === 'Transistor') : count === 204 ? model.games.find(game => game.name === 'Invisible, Inc.') : count === 203 ? model.games.find(game => game.name === 'Oxygen Not Included') : count === 201 ? model.games.find(game => game.name === 'VVVVVV') : count === 200 ? model.games.find(game => game.name === 'Endless Sky') : count === 198 ? model.games.find(game => game.name === 'Democracy 3: Africa') : count === 196 ? model.games.find(game => game.name === 'Luck be a Landlord') : count === 195 ? model.games.find(game => game.name === 'Triple Town') : count === 194 ? model.games.find(game => game.name === 'Spirit Crossing') : count === 192 ? model.games.find(game => game.name === 'Lake') : count === 191 ? model.games.find(game => game.name === 'Road Not Taken') : count === 190 ? model.games.find(game => game.name === 'Balatro') :
      model.games.findLast(game => game.coverage === 'unknown');
    assert.ok(late && late.coverage === 'unknown');
    const observed = model.games.find(game => game.coverage === 'partial');
    const state = { version: model.version, catalog: model.catalog, evidence: model.evidence,
      pair: [observed.id, late.id], query: late.name, tag: '' };
    const hash = encodeObservationState(model, state);
    assert.equal(runtime.encodeObservationState(embedded, state), hash);
    assert.equal(JSON.stringify(runtime.decodeObservationState(embedded, hash)),
      JSON.stringify(decodeObservationState(model, hash)));
    assert.throws(() => runtime.decodeObservationState(embedded,
      '#facts=' + encodeURIComponent(JSON.stringify({ ...state, evidence: '0'.repeat(40) }))),
      /Incompatible observation link version/);
    assert.equal(JSON.stringify(runtime.compareObservations(embedded, ...state.pair)),
      JSON.stringify(compareObservations(model, ...state.pair)));
    for (const game of model.games)
      assert.equal(JSON.stringify(runtime.searchObservations(embedded, game.name)),
        JSON.stringify(searchObservations(model, game.name)));
  }
});
