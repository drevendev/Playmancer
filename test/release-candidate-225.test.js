import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validateCatalogSnapshot } from '../src/catalog.js';
import { recordedStorefrontMatches } from '../src/demo.js';
import { readReleaseObservations, gitObservationBlob } from '../scripts/build-observations.mjs';
import { CATALOG_225_ID, CATALOG_225_SHA, OBSERVATIONS_225_SHA,
  encodeObservationState, decodeObservationState } from '../src/observations.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => readFileSync(new URL('../examples/' + name, import.meta.url));
const before = read('catalog.multistore-223.real.json');
const bytes = read('catalog.multistore-225.real.json');
const previous = JSON.parse(before);
const current = validateCatalogSnapshot(JSON.parse(bytes), { requirePublishable: true });

test('all seven Dreven Games browser releases have one canonical itch.io destination', () => {
  assert.equal(current.snapshotId, CATALOG_225_ID);
  assert.equal(current.games.length, 225);
  assert.deepEqual(current.games.slice(0, 223), previous.games);
  assert.deepEqual(current.sources.slice(0, previous.sources.length), previous.sources);
  assert.equal(current.sources.length, previous.sources.length + 2);
  assert.equal(current.games.filter(g => g.storeLinks.length).length, 224);
  const links = current.games.flatMap(g => g.storeLinks);
  assert.equal(new Set(links.map(l => l.url)).size, 290);
  assert.deepEqual(['steam', 'googleplay', 'itch'].map(s => links.filter(l => l.store === s).length), [215, 38, 37]);
  const slugs = ['idle-fantasy-shop', 'shadow-runner', 'hunter-adventure', 'devmatch',
    'bellbloom', 'rogue-snake', 'christmas-stampedeer'];
  const publisher = 'https://drevengames.itch.io/';
  assert.deepEqual(links.filter(l => l.url.startsWith(publisher)).map(l => l.url), slugs.map(s => publisher + s));
  for (const slug of slugs) {
    const matches = recordedStorefrontMatches(current.games, publisher + slug);
    assert.deepEqual(matches.map(g => g.id), ['dreven:' + slug]);
    assert.ok(matches[0].platforms.includes('browser'));
  }
  assert.deepEqual(recordedStorefrontMatches(current.games, 'https://other.itch.io/rogue-snake'), []);
});

test('each December listing has its own field receipt and only observed genre and platform data', () => {
  const games = current.games.slice(223);
  assert.deepEqual(games.map(g => [g.name, g.themes]), [
    ['Rogue Snake', ['action game', 'roguelite']],
    ['Christmas Stampedeer', ['simulation video game', 'construction and management simulation']],
  ]);
  for (const game of games) {
    const slug = game.id.slice('dreven:'.length);
    const id = 'drevengames.itch.io/' + slug;
    assert.equal(game.kind, 'game');
    assert.equal(game.sourceId, 'dreven-owned-' + slug);
    assert.equal(current.sources.find(s => s.id === game.sourceId).rights.reference, 'https://' + id);
    assert.deepEqual(game.externalIds, [{ provider: 'itch', id }]);
    assert.deepEqual(game.storeLinks, [{ store: 'itch', url: 'https://' + id }]);
    assert.deepEqual(game.platforms, ['browser']);
    for (const field of ['description', 'parentId', 'mechanics', 'coop']) assert.equal(game[field], null);
  }
  const expanded = structuredClone(current);
  expanded.games.at(-1).mechanics = ['unsupported'];
  assert.throws(() => validateCatalogSnapshot(expanded, { requirePublishable: true }), /Field not cleared/);
});

test('225 binds the unchanged 30-profile fact inventory and rejects mismatched versions', async () => {
  const facts = read('semantic-tags-reviewed-30.catalog225.v1.json');
  assert.equal(gitObservationBlob(bytes), CATALOG_225_SHA);
  assert.equal(gitObservationBlob(facts), OBSERVATIONS_225_SHA);
  assert.deepEqual(JSON.parse(facts), {
    ...JSON.parse(read('semantic-tags-reviewed-30.catalog223.v1.json')),
    catalogSnapshotId: CATALOG_225_ID, catalogGitBlobSha1: CATALOG_225_SHA,
  });
  const prior = await readReleaseObservations(root, previous, before);
  const model = await readReleaseObservations(root, current, bytes);
  assert.equal(model.games.length, 225);
  assert.equal(model.observedGames, 30);
  assert.equal(model.factCount, 122);
  for (const game of prior.games) assert.deepEqual(model.games.find(g => g.id === game.id), game);
  for (const { id, name } of current.games.slice(223)) {
    assert.deepEqual(model.games.find(g => g.id === id), { id, name, coverage: 'unknown', facts: [] });
  }
  const state = { version: prior.version, catalog: prior.catalog, evidence: prior.evidence, pair: [], query: '', tag: '' };
  const hash = encodeObservationState(prior, state);
  assert.deepEqual(decodeObservationState(prior, hash), state);
  assert.throws(() => decodeObservationState(model, hash));
  await assert.rejects(readReleaseObservations(root, current, before), /blob mismatch/);
});
