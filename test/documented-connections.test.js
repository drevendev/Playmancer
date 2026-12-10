import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const ui = await readFile(new URL("../src/demo-ui.js", import.meta.url), "utf8");
const start = "// BEGIN DOCUMENTED CONNECTIONS\n", end = "// END DOCUMENTED CONNECTIONS\n";
assert.equal(ui.split(start).length, 2);
assert.equal(ui.split(end).length, 2);
const source = ui.split(start)[1].split(end)[0];
const select = new Function(source + "\nreturn documentedConnections;")();
const disco = "wikidata:q127164835", ebb = "wikidata:q131438861", sovereign = "wikidata:q119711007", other = "wikidata:q106960062";
const catalog = JSON.parse(await readFile(new URL("../examples/catalog.multistore-150.real.json", import.meta.url), "utf8"));
const games = new Map(catalog.games.map(game => [game.id, game]));
const basket = (...ids) => ({ seeds: ids.map(id => ({id, weight: 1})), platform: "any", coopOnly: false, excluded: [] });
const partition = (...ids) => ({ranked: [], uncertain: ids.map(id => ({id, reason: "missing-seed-affinity"})), excluded: []});
const keys = value => [...value.keys()];

test("documented influences retain authored direction, distinct candidates and original evidence", () => {
  const result = partition(ebb, sovereign, other);
  const state = basket(disco);
  const before = JSON.stringify([state, result]);
  const groups = select(state, result, games, false);
  assert.deepEqual(keys(groups), [ebb, sovereign]);
  assert.equal(groups.get(ebb)[0].from, ebb);
  assert.equal(groups.get(ebb)[0].to, disco);
  assert.equal(groups.get(ebb)[0].url, "https://steamcommunity.com/app/2057760/discussions/0/759556695324210776/");
  assert.equal(groups.get(sovereign)[0].from, sovereign);
  assert.equal(groups.get(sovereign)[0].to, disco);
  assert.equal(JSON.stringify([state, result]), before);
  const reverse = select(basket(ebb), partition(disco, sovereign), games, false);
  assert.deepEqual(keys(reverse), [disco]); // no inferred two-hop edge
  assert.deepEqual(reverse.get(disco), groups.get(ebb));
  const grouped = select(basket(ebb, sovereign), partition(disco), games, false);
  assert.deepEqual(keys(grouped), [disco]);
  assert.equal(grouped.get(disco).length, 2);
  assert.deepEqual(keys(select(basket(disco, ebb), partition(sovereign, other), games, false)), [sovereign]);
});

test("connections fail closed for ranking, filters, exclusions, missing identities and synthetic profiles", () => {
  const state = basket(disco), result = partition(ebb, sovereign);
  for (const s of [basket(), basket(other), {...state, platform: "linux"}, {...state, coopOnly: true}])
    assert.equal(select(s, result, games, false).size, 0);
  assert.equal(select(state, result, games, true).size, 0);
  assert.equal(select(state, {...result, ranked: [{id: other}]}, games, false).size, 0);
  assert.deepEqual(keys(select({...state, excluded: [ebb]}, result, games, false)), [sovereign]);
  assert.equal(select(state, {ranked: [], uncertain: [{id: ebb, reason: "hard-constraint-unknown"}], excluded: []}, games, false).size, 0);
  assert.equal(select(state, result, new Map([[disco, games.get(disco)]]), false).size, 0);
  const missingStore = new Map(games);
  missingStore.set(ebb, {...games.get(ebb), storeLinks: []});
  assert.deepEqual(keys(select(state, result, missingStore, false)), [sovereign]);
});
