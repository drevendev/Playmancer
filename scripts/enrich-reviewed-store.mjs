#!/usr/bin/env node
// Offline, independently reviewed addition of one store to an existing base game.
// No network lookup, automatic admission, ranking change, or release promotion.
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { validateCatalogSnapshot } from "../src/catalog.js";

const fields = ["id", "kind", "name", "sourceId", "externalIds", "storeLinks"];
const rightsBasis = "factual-identifiers-and-links-only";
const cc0 = "https://www.wikidata.org/wiki/Wikidata:Licensing";
function exactRecord(value, keys, label) {
  if (!value || Object.getPrototypeOf(value) !== Object.prototype ||
      Object.keys(value).length !== keys.length || keys.some(k => !Object.hasOwn(value, k)))
    throw new Error("Unexpected " + label + " fields");
}
function canonicalStore(store) {
  exactRecord(store, ["store", "id", "url"], "store receipt");
  const {id, url} = store;
  if (typeof id !== "string" || typeof url !== "string") throw new Error("Invalid store receipt");
  let expected;
  if (store.store === "steam" && /^[1-9][0-9]*$/.test(id))
    expected = "https://store.steampowered.com/app/" + id;
  else if (store.store === "googleplay" && /^[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z][A-Za-z0-9_]*)+$/.test(id))
    expected = "https://play.google.com/store/apps/details?id=" + id;
  else if (store.store === "itch" && /^[a-z0-9-]+\.itch\.io\/[a-z0-9][a-z0-9-]*$/.test(id))
    expected = "https://" + id;
  if (!expected || expected !== url) throw new Error("Noncanonical store receipt");
  return store;
}
export function enrichReviewedStore(base, receipt) {
  const valid = validateCatalogSnapshot(base, {requirePublishable:true});
  exactRecord(receipt, ["schemaVersion","baseSnapshotId","snapshotId","reviewedAt","rightsBasis",
    "gameId","expectedSourceId","identityRevision","reviewedSameBaseGame","store"], "enrichment");
  if (valid.kind !== "real" || receipt.schemaVersion !== 1 ||
      receipt.baseSnapshotId !== valid.snapshotId ||
      typeof receipt.snapshotId !== "string" || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(receipt.snapshotId) ||
      receipt.snapshotId === valid.snapshotId || receipt.rightsBasis !== rightsBasis ||
      typeof receipt.reviewedAt !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(receipt.reviewedAt) ||
      !Number.isFinite(Date.parse(receipt.reviewedAt)) ||
      new Date(receipt.reviewedAt).toISOString().slice(0,10) !== receipt.reviewedAt ||
      typeof receipt.identityRevision !== "string" || !/^[1-9][0-9]*$/.test(receipt.identityRevision) ||
      receipt.reviewedSameBaseGame !== true)
    throw new Error("Invalid enrichment version, date, rights or identity review");
  const game = valid.games.find(g => g.id === receipt.gameId);
  if (!game || game.kind !== "game" || game.parentId !== null ||
      !/^wikidata:q[1-9][0-9]*$/.test(game.id) || game.sourceId !== receipt.expectedSourceId)
    throw new Error("Expected existing reviewed canonical base game");
  const qid = game.id.slice(9).toUpperCase();
  if (!game.externalIds.some(e => e.provider === "wikidata" && e.id === qid))
    throw new Error("Missing canonical Wikidata identity");
  const oldSource = valid.sources.find(s => s.id === game.sourceId);
  // Narrow initial contract: only factual mixed-store receipts, not legacy
  // genre/gameplay sources whose field-specific attribution needs a wider model.
  if (!oldSource.id.startsWith("reviewed-mixed-") || oldSource.kind !== "licensed" ||
      oldSource.rights.status !== "approved" || oldSource.rights.reference !== cc0 ||
      oldSource.rights.fields.length !== fields.length ||
      fields.some(f => !oldSource.rights.fields.includes(f)) ||
      !oldSource.attribution.includes("https://www.wikidata.org/wiki/" + qid + " (Wikidata CC0)") ||
      !game.storeLinks.length)
    throw new Error("Unsupported prior factual receipt");
  const store = canonicalStore(receipt.store);
  if (game.storeLinks.some(s => s.store === store.store) ||
      game.externalIds.some(e => e.provider === store.store))
    throw new Error("Store already recorded; replacement is not enrichment");
  const sourceId = "reviewed-mixed-" + receipt.snapshotId + "-" + game.id.replace(":", "-");
  const identity = "https://www.wikidata.org/w/index.php?title=" + qid + "&oldid=" + receipt.identityRevision;
  const source = {...oldSource, id:sourceId, attribution:
    oldSource.attribution + " Prior source: " + oldSource.id + "; Same base-game identity: " + identity +
    "; " + store.store + " identifier/link: " + store.url + "; Reviewed " + receipt.reviewedAt +
    "; factual identifiers and links only; no store content rights claimed."};
  const next = {...game, sourceId,
    externalIds:[...game.externalIds,{provider:store.store,id:store.id}],
    storeLinks:[...game.storeLinks,{store:store.store,url:store.url}]};
  // Whole-catalog validation rejects cross-record IDs and URL collisions,
  // including publisher-qualified itch identities. Never change any other row.
  return validateCatalogSnapshot({...valid, snapshotId:receipt.snapshotId,
    sources:[...valid.sources,source],
    games:valid.games.map(g => g.id === game.id ? next : g)}, {requirePublishable:true});
}
async function main() {
  const paths = process.argv.slice(2);
  if (paths.length !== 3 || paths.some(p => p.startsWith("-")))
    throw new Error("Usage: node scripts/enrich-reviewed-store.mjs BASE.json RECEIPT.json NEW.json");
  const [base,receipt] = await Promise.all(paths.slice(0,2).map(async p => JSON.parse(await readFile(p,"utf8"))));
  const result = enrichReviewedStore(base,receipt);
  await writeFile(paths[2], JSON.stringify(result,null,2)+"\n", {flag:"wx"});
  console.log(JSON.stringify({snapshotId:result.snapshotId,games:result.games.length,
    linkedBaseGames:result.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,
    addedStoreLinks:1,scope:"RECORDED_REVIEW_ONLY_NOT_LIVE_VERIFICATION"}));
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch(error => {console.error(error.message);process.exitCode=1;});
