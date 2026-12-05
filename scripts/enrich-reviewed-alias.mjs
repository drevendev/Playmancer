#!/usr/bin/env node
// Offline enrichment of an existing factual Wikidata base-game receipt.
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { validateCatalogSnapshot } from "../src/catalog.js";

const fields = ["id","kind","name","sourceId","externalIds","storeLinks"];
const cc0 = "https://www.wikidata.org/wiki/Wikidata:Licensing";
const titleKey = value => value.normalize("NFKC").trim().replace(/\s+/gu," ").toLowerCase();
function record(value, keys) {
  if (!value || Object.getPrototypeOf(value) !== Object.prototype ||
      Object.keys(value).length !== keys.length || keys.some(k => !Object.hasOwn(value,k)))
    throw new Error("Unexpected alias enrichment fields");
}
export function enrichReviewedAlias(base, receipt) {
  const valid = validateCatalogSnapshot(base,{requirePublishable:true});
  record(receipt,["schemaVersion","baseSnapshotId","snapshotId","reviewedAt","rightsBasis",
    "gameId","expectedSourceId","reviewedSameBaseGame","alias"]);
  if (valid.kind !== "real" || receipt.schemaVersion !== 1 ||
      receipt.baseSnapshotId !== valid.snapshotId ||
      typeof receipt.snapshotId !== "string" || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(receipt.snapshotId) ||
      receipt.snapshotId === valid.snapshotId || receipt.rightsBasis !== "factual-identifiers-and-links-only" ||
      typeof receipt.reviewedAt !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(receipt.reviewedAt) ||
      !Number.isFinite(Date.parse(receipt.reviewedAt)) ||
      new Date(receipt.reviewedAt).toISOString().slice(0,10) !== receipt.reviewedAt ||
      receipt.reviewedSameBaseGame !== true)
    throw new Error("Invalid enrichment version, date, rights or identity review");
  const game = valid.games.find(g => g.id === receipt.gameId);
  if (!game || game.kind !== "game" || game.parentId !== null ||
      !/^wikidata:q[1-9][0-9]*$/.test(game.id) || game.sourceId !== receipt.expectedSourceId)
    throw new Error("Expected existing reviewed canonical base game");
  const qid = game.id.slice(9).toUpperCase();
  const identity = "https://www.wikidata.org/wiki/" + qid;
  if (!game.externalIds.some(e => e.provider === "wikidata" && e.id === qid))
    throw new Error("Missing canonical Wikidata identity");
  const oldSource = valid.sources.find(s => s.id === game.sourceId);
  const oldFields = game.aliases.length ? [...fields,"aliases"] : fields;
  if (!oldSource.id.startsWith("reviewed-mixed-") || oldSource.kind !== "licensed" ||
      oldSource.rights.status !== "approved" || oldSource.rights.reference !== cc0 ||
      oldSource.rights.fields.length !== oldFields.length ||
      oldFields.some(f => !oldSource.rights.fields.includes(f)) ||
      !oldSource.attribution.includes(identity + " (Wikidata CC0)") || !game.storeLinks.length)
    throw new Error("Unsupported prior factual receipt");
  record(receipt.alias,["name","reference"]);
  const {name,reference} = receipt.alias;
  // Initial contract: CC0 title on the same canonical item, not an arbitrary URL.
  if (typeof name !== "string" || !name.trim() || name !== name.trim() ||
      name.length > 160 || /[\u0000-\u001f\u007f]/u.test(name) ||
      reference !== identity || game.aliases.length >= 8)
    throw new Error("Invalid reviewed alias or reference");
  if (valid.games.some(g => [g.id,g.name,...g.aliases].some(value => titleKey(value) === titleKey(name))))
    throw new Error("Ambiguous title or alias: " + name);
  const sourceId = "reviewed-mixed-" + receipt.snapshotId + "-" + game.id.replace(":", "-");
  const source = {...oldSource,id:sourceId,attribution:
    oldSource.attribution + " Prior source: " + oldSource.id + "; Reviewed alias: " +
    JSON.stringify(name) + " — " + reference + "; Reviewed " + receipt.reviewedAt +
    "; factual alternate title only; no store content rights claimed.",
    rights:{...oldSource.rights,fields:[...fields,"aliases"]}};
  const next = {...game,sourceId,aliases:[...game.aliases,name]};
  return validateCatalogSnapshot({...valid,snapshotId:receipt.snapshotId,
    sources:[...valid.sources,source],
    games:valid.games.map(g => g.id === game.id ? next : g)},{requirePublishable:true});
}
async function main() {
  const paths = process.argv.slice(2);
  if (paths.length !== 3 || paths.some(p => p.startsWith("-")))
    throw new Error("Usage: node scripts/enrich-reviewed-alias.mjs BASE.json RECEIPT.json NEW.json");
  const [base,receipt] = await Promise.all(paths.slice(0,2).map(async p => JSON.parse(await readFile(p,"utf8"))));
  const result = enrichReviewedAlias(base,receipt);
  await writeFile(paths[2],JSON.stringify(result,null,2)+"\n",{flag:"wx"});
  console.log(JSON.stringify({snapshotId:result.snapshotId,games:result.games.length,
    linkedBaseGames:result.games.filter(g=>g.kind==="game"&&g.storeLinks.length).length,
    addedAliases:1,scope:"RECORDED_REVIEW_ONLY_NOT_LIVE_VERIFICATION"}));
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch(error=>{console.error(error.message);process.exitCode=1;});
