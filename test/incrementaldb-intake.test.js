import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appendReviewedMixedStore } from "../scripts/import-reviewed-mixed.mjs";
import { screenReviewedBatch } from "../scripts/screen-reviewed-batch.mjs";
import { recordedStorefrontMatches } from "../src/demo.js";
import { validateCatalogSnapshot } from "../src/catalog.js";

const read = file => JSON.parse(readFileSync(new URL("../examples/" + file, import.meta.url)));
const base = read("catalog.multistore-223.real.json");
const batch = read("reviewed-incrementaldb-2026-12-30.json");
const reference = slug => "https://www.incrementaldb.com/game/" + slug;
const identity = id => ({provider: "incrementaldb", id, reference: reference(id), redirectQids: []});
const project = games => appendReviewedMixedStore(base, {...batch, games});

test("IncrementalDB adds ten distinct games and thirteen official links without changing older records", () => {
  const snapshot = project(batch.games);
  assert.deepEqual(validateCatalogSnapshot(snapshot, {requirePublishable:true}), snapshot);
  assert.deepEqual(snapshot.games.slice(0, 223), base.games);
  assert.deepEqual(snapshot.sources.slice(0, base.sources.length), base.sources);
  assert.equal(snapshot.games.length, 233);
  const links = snapshot.games.slice(223).flatMap(game => game.storeLinks);
  assert.deepEqual(["steam", "itch", "googleplay"].map(store =>
    links.filter(link => link.store === store).length), [5, 5, 3]);
  assert.equal(new Set(links.map(link => link.url)).size, 13);
  assert.equal(snapshot.games.filter(game => game.storeLinks.length).length, 232);
  assert.deepEqual(snapshot, project(batch.games.toReversed().map(game =>
    ({...game, stores:game.stores.toReversed()}))));
  const screen = screenReviewedBatch(base, batch);
  assert.deepEqual(screen.readyIndices, [...batch.games.keys()]);
  for (const [index, row] of batch.games.entries()) {
    const id = "incrementaldb:game." + row.identity.id;
    assert.equal(screen.rows[index].id, id);
    const game = snapshot.games.find(g => g.id === id);
    assert.equal(game.name, row.name);
    assert.equal(game.kind, "game");
    assert.deepEqual(game.externalIds[0], {provider:"incrementaldb", id:row.identity.id});
    for (const field of ["description", "mechanics", "themes", "platforms", "coop"])
      assert.equal(game[field], null);
    const source = snapshot.sources.find(s => s.id === game.sourceId);
    assert.ok(source.attribution.includes(reference(row.identity.id)));
    assert.equal(source.rights.reference, row.releaseEvidence);
    for (const store of row.stores)
      assert.deepEqual(recordedStorefrontMatches(snapshot.games, store.url), [game]);
    assert.deepEqual(recordedStorefrontMatches(snapshot.games, row.identity.reference), []);
  }
  assert.deepEqual(screenReviewedBatch(snapshot, {...batch, snapshotId:"retry"}).readyIndices, []);
});

test("existing games are blocked by store identity even with different titles and legacy itch IDs", () => {
  const existing = [
    ["idle-fantasy-shop", "itch", "drevengames.itch.io/idle-fantasy-shop", "https://"],
    ["melvor-idle", "steam", "1267910", "https://store.steampowered.com/app/"],
    ["melvor-idle", "googleplay", "com.malcs.melvoridle", "https://play.google.com/store/apps/details?id="]
  ];
  for (const [slug, store, id, prefix] of existing) {
    const url = prefix + id;
    const duplicate = {...batch.games[0], name:"Changed display title", identity:identity(slug),
      releaseEvidence:url, stores:[{store,id,url}]};
    assert.throws(() => project([duplicate]), /External ID collision/);
    const report = screenReviewedBatch(base, {...batch, games:[duplicate, batch.games[0]]});
    assert.deepEqual(report.readyIndices, [1]);
    assert.equal(report.rows[0].status, "blocked");
  }
  const conflict = {...batch.games[1], identity:batch.games[0].identity};
  assert.deepEqual(screenReviewedBatch(base, {...batch, games:[batch.games[0], conflict]})
    .rows.map(row => row.status), ["conflict", "conflict"]);
});

test("a discovery page cannot supply a release, a title alias, or unreviewed features", () => {
  const row = batch.games[0];
  const normalized = project(["-example", "example", "a_b"].map((id, i) =>
    ({...batch.games[i], identity:identity(id)})));
  assert.deepEqual(normalized.games.slice(-3).map(g => g.id),
    ["incrementaldb:game.-example", "incrementaldb:game.a_b", "incrementaldb:game.example"]);
  for (const bad of [
    ...["", "-", "A", "a/b", "a?demo", "a#b", "a.b", "a%20b", "a".repeat(161)].map(id => ({identity:identity(id)})),
    {identity:{...row.identity, reference:reference("other")}},
    {identity:{...row.identity, reference:"https://www.incrementaldb.com.example/game/" + row.identity.id}},
    {identity:{...row.identity, redirectQids:["Q123"]}},
    {reviewedBaseGame:false}, {stores:[]}, {releaseEvidence:row.identity.reference},
    {releaseEvidence:batch.games[1].releaseEvidence}, {releaseEvidence:row.releaseEvidence + "?ref=x"},
    {reviewedAliases:[{name:"Unverified", reference:row.identity.reference}]},
    {tags:["idle"]}, {votes:50}, {description:"Unreviewed"}
  ]) assert.throws(() => project([{...row, ...bad}]));
});
