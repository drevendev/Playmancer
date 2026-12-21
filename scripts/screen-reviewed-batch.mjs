#!/usr/bin/env node
// Offline diagnostic for reviewed receipts. Does not fetch, publish, approve or
// write a catalog. All publication still uses the strict mixed-store importer.
import { readBoundedJson } from "./read-bounded-json.mjs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { appendReviewedMixedStore } from "./import-reviewed-mixed.mjs";
import { validateCatalogSnapshot } from "../src/catalog.js";

export const MAX_SCREEN_ROWS = 50;
export const MAX_SCREEN_BASE_BYTES = 8 * 1024 * 1024;
export const MAX_SCREEN_BATCH_BYTES = 256 * 1024;
const envelope = ["schemaVersion", "snapshotId", "reviewedAt", "rightsBasis", "games"];
const titleKey = name => name.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();

function keys(game) {
  return [
    ["canonical-id", game.id],
    // The catalog resolver shares one case-insensitive NFC namespace for IDs and aliases.
    ...[game.id, ...game.aliases].map(token => ["identity-token", token.normalize("NFC").toLowerCase()]),
    ...[game.name, ...game.aliases].map(name => ["title", titleKey(name)]),
    ...game.externalIds.map(({provider,id}) => ["external-id", provider, id]),
    ...game.storeLinks.map(({url}) => ["store-url", url])
  ].map(parts => JSON.stringify(parts));
}

export function screenReviewedBatch(base, batch) {
  const original = validateCatalogSnapshot(base, { requirePublishable: true });
  if (original.kind !== "real") throw new Error("Expected a real base snapshot");
  if (!batch || Object.getPrototypeOf(batch) !== Object.prototype ||
      Object.keys(batch).length !== envelope.length ||
      envelope.some(key => !Object.hasOwn(batch, key)) ||
      batch.schemaVersion !== 1 ||
      typeof batch.snapshotId !== "string" ||
      !/^[a-z0-9][a-z0-9-]{0,79}$/.test(batch.snapshotId) ||
      batch.snapshotId === original.snapshotId ||
      typeof batch.reviewedAt !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(batch.reviewedAt) ||
      !Number.isFinite(Date.parse(batch.reviewedAt)) ||
      new Date(batch.reviewedAt).toISOString().slice(0, 10) !== batch.reviewedAt ||
      batch.rightsBasis !== "factual-identifiers-and-links-only" ||
      !Array.isArray(batch.games) || !batch.games.length ||
      batch.games.length > MAX_SCREEN_ROWS)
    throw new Error("Invalid screening envelope, snapshot, rights, date or row limit");
  const rows = [];
  const owners = new Map();
  for (const [index, receipt] of batch.games.entries()) {
    try {
      const single = appendReviewedMixedStore(original, {...batch, games:[receipt]});
      const game = single.games.at(-1);
      const row = {index, status:"structurally-ready", id:game.id, conflicts:[]};
      rows.push(row);
      for (const key of new Set(keys(game))) {
        if (!owners.has(key)) owners.set(key, []);
        owners.get(key).push(index);
      }
    } catch (error) {
      rows.push({index, status:"blocked", reason:error.message});
    }
  }
  // Do not let input order decide which conflicting identity wins.
  for (const [key, indices] of owners) {
    if (indices.length < 2) continue;
    for (const index of indices) {
      rows[index].status = "conflict";
      rows[index].conflicts.push({key:JSON.parse(key), with:indices.filter(i => i !== index)});
    }
  }
  const readyIndices = rows.filter(row => row.status === "structurally-ready").map(row => row.index);
  // A complete combined validation remains mandatory even after indexing.
  // Fail closed rather than certify a subset if another invariant is missed.
  const candidate = readyIndices.length ? appendReviewedMixedStore(original, {
    ...batch, games:readyIndices.map(index => batch.games[index])
  }) : null;
  return {
    scope:"OFFLINE_STRUCTURAL_SCREEN_NOT_SOURCE_OR_RELEASE_VERIFICATION",
    baseSnapshotId:original.snapshotId,
    proposedSnapshotId:batch.snapshotId,
    baseCount:original.games.length,
    proposedCount:candidate?.games.length ?? original.games.length,
    readyIndices,
    rows
  };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length !== 2 || args.some(path => path.startsWith("-")))
    throw new Error("Usage: node scripts/screen-reviewed-batch.mjs BASE.json REVIEWED_BATCH.json");
  const [base, batch] = await Promise.all([
    readBoundedJson(args[0], MAX_SCREEN_BASE_BYTES, "Base snapshot"),
    readBoundedJson(args[1], MAX_SCREEN_BATCH_BYTES, "Reviewed batch")
  ]);
  const report = screenReviewedBatch(base,batch);
  console.log(JSON.stringify(report,null,2));
  if (report.readyIndices.length !== report.rows.length) process.exitCode = 2;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
