import { BY_ID, CATALOG, CATALOG_VERSION, METHOD_VERSION, DEMO_SNAPSHOT, PLATFORMS, decodeState, encodeState, initialState, observedGenreMass, recommend, validateState, recordedStorefrontMatches } from "./demo.js";
import { bindBridgeControls, renderBridge } from "./bridge-ui.js";
const $ = (id) => document.getElementById(id);
const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};
const notes = {
  intersection: "A conservative weighted harmonic mean: one weak match lowers the whole-basket fit.",
  blend: "A list-level objective: average fit plus additional coverage of currently underrepresented strands.",
  arithmetic: "The weighted arithmetic baseline. A strong match can compensate for a weak one.",
};
const reasons = { seed: "already in your basket", "hard-constraint-fail": "fails a required filter",
  "hard-constraint-unknown": "required filter evidence is unknown", "missing-seed-affinity": "insufficient comparable feature evidence" };
const syntheticCatalog = DEMO_SNAPSHOT.kind === "synthetic";
// Source receipts identify the publisher for discovery and attribution only.
const drevenReceipts = new Map([
  ["dreven-owned", "docs/STOREFRONTS.md"],
  ["dreven-owned-bellbloom", "docs/REAL_EXPANSION_31.md"],
  ["dreven-owned-rogue-snake", "docs/REAL_EXPANSION_225.md"],
  ["dreven-owned-christmas-stampedeer", "docs/REAL_EXPANSION_225.md"],
]);
const drevenCount = CATALOG.filter(game => drevenReceipts.has(game.sourceId)).length;
const hasDreven = drevenCount > 0;
const storeNames = { steam: "Steam", itch: "itch.io", googleplay: "Google Play" };
// The checked-in observation inventory is an independent, partial source.
// Never feed this positive-only information into scores, hard filters or shares.
const inlineGameplayFacts = (() => {
  const entry = $("observation-explorer-entry");
  const payload = $("inline-gameplay-facts");
  if (!entry || !payload || syntheticCatalog) return null;
  const data = JSON.parse(payload.textContent);
  if (data.catalog !== CATALOG_VERSION ||
      data.version !== entry.dataset.observationVersion ||
      data.evidence !== entry.dataset.observationEvidence) {
    throw new Error("Inline Gameplay Facts revision does not match the player");
  }
  return new Map(data.games.map(game => [game.id,
    new Map(game.facts.map(fact => [fact.id, fact.label]))]));
})();
function renderObservedOverlap(game) {
  const candidate = inlineGameplayFacts?.get(game.id);
  if (!candidate) return null;
  const matches = state.seeds.flatMap(seed => {
    const favorite = inlineGameplayFacts.get(seed.id);
    if (!favorite || seed.id === game.id) return [];
    const labels = [...candidate].filter(([tag]) => favorite.has(tag))
      .map(([, label]) => label);
    return labels.length ? [{ id: seed.id, name: BY_ID.get(seed.id).name, labels }] : [];
  });
  if (!matches.length) return null;
  const count = matches.reduce((sum, match) => sum + match.labels.length, 0);
  const details = element("details", undefined, "observed-overlap");
  details.append(element("summary", `Extra recorded gameplay overlap (${count} positive observations)`));
  details.append(element("p",
    "Independently recorded selected facts, not a full feature comparison. Missing or unrecorded facts are unknown, not mismatches. These facts do not change ranking.", "hint"));
  for (const match of matches) {
    details.append(element("p", `With ${match.name}: ${match.labels.join(", ")}.`));
    // The compact positive summary is not the evidence receipt: open the
    // separately version-pinned two-game view for inspectable source links.
    const receipt = element("a", `Inspect sources with ${match.name} (new tab)`, "fact-compare-link");
    receipt.href = pinnedFactsLink(match.id, game.id, $("observation-explorer-entry"));
    receipt.target = "_blank";
    receipt.rel = "noopener noreferrer";
    details.append(receipt);
  }
  return details;
}

// A positive platform observation is not an exhaustive compatibility list.
// Keep strict filtering, but do not tell players that an unlisted platform is
// known to be unsupported. Explicitly observed non-co-op is different.
function hardFilterExplanation(game) {
  // A sourced negative co-op observation is an actual failure. An unlisted
  // platform in the real catalog is instead a positive-receipt gap (unknown).
  if (state.coopOnly && game.coop === false) return "co-op explicitly recorded as unavailable";
  if (syntheticCatalog && state.platform !== "any" && game.platforms !== null &&
      !game.platforms.includes(state.platform))
    return `no recorded ${state.platform} support in this fictional profile`;
  return reasons["hard-constraint-fail"];
}
// A hard-filter unknown is not the same as a documented failure. Explain
// which required facts are missing without inferring unsupported platforms.
function hardUnknownExplanation(game) {
  const missing = [];
  if (state.platform !== "any") {
    if (game.platforms === null)
      missing.push(`support for required platform ${state.platform} is unrecorded`);
    else if (!syntheticCatalog && !game.platforms.includes(state.platform))
      missing.push(`no recorded ${state.platform} support in this snapshot (not proof the game is unavailable there)`);
  }
  if (state.coopOnly && game.coop === null)
    missing.push("required co-op support is unrecorded");
  return missing.length ? `missing evidence: ${missing.join("; ")} (not proof of incompatibility)`
    : reasons["hard-constraint-unknown"];
}
function renderStoreLinks(game) {
  if (!game.storeLinks?.length) return null;
  const row = element("span", undefined, "storefront-links");
  for (const link of game.storeLinks) {
    const anchor = element("a", storeNames[link.store]);
    anchor.href = link.url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.setAttribute("aria-label", "View " + game.name + " on " + storeNames[link.store]);
    row.append(anchor);
  }
  return row;
}
// Bind player-facing provenance documents to the exact built release, not the
// moving master branch. Local unpublished previews use master as navigation only.
function catalogReceiptBase() {
  const revision = document.querySelector('meta[name="playmancer-revision"]')?.getAttribute("content") ?? "";
  const ref = /^[0-9a-f]{40}$/.test(revision) ? revision : "master";
  return `https://github.com/drevendev/Playmancer/blob/${ref}/`;
}
// Keep historical source receipts explicit for each immutable snapshot.
// Later reviewed Steam identities do not acquire earlier genre evidence.
function renderCatalogReceipts() {
  // Each exact snapshot inherits the receipt groups of its predecessors.
  // Non-cumulative releases require an explicit policy change, not a guessed ID.
  // BEGIN CATALOG RECEIPT TABLE (strict JSON, shared with checkout-based acceptance)
  const receiptTable = {
    "prefix": [["Original Wikidata games","docs/REAL_PILOT.md"],["Seven added Wikidata games","docs/REAL_EXPANSION.md"]],
    "history": [
      ["multi-store-genre-pilot-2026-10-28"],
      ["multi-store-genre-pilot-30-2026-10-28",["Six new Wikidata games","docs/REAL_EXPANSION_30.md"]],
      ["multi-store-genre-pilot-31-2026-11-24",["Bellbloom source receipt","docs/REAL_EXPANSION_31.md"]],
      ["multi-store-genre-pilot-35-2026-11-24",["Four reviewed Steam game receipts","examples/reviewed-steam-batch-2026-11-24.json"]],
      ["multi-store-genre-pilot-51-2026-11-25",["51-game expansion receipts","docs/REAL_EXPANSION_51.md"],["Sixteen reviewed Steam game receipts","examples/reviewed-steam-batch-2026-11-25.json"]],
      ["multi-store-identity-candidate-54-2026-11-26",["Mixed-store expansion receipts","docs/REVIEWED_MIXED_54.md"],["Three reviewed mixed-store game receipts","examples/reviewed-mixed-batch-2026-11-26.json"]],
      ["multi-store-identity-candidate-58-2026-11-27",["58-game mixed-store expansion receipts","docs/REVIEWED_MIXED_58.md"],["Four additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-11-27.json"]],
      ["multi-store-identity-candidate-62-2026-11-27",["62-game mixed-store expansion receipts","docs/REVIEWED_MIXED_62.md"],["Four additional reviewed game receipts","examples/reviewed-mixed-batch-2026-11-27b.json"]],
      ["multi-store-identity-candidate-66-2026-11-28",["66-game mixed-store expansion receipts","docs/REVIEWED_MIXED_66.md"],["Four additional reviewed game receipts","examples/reviewed-mixed-batch-2026-11-28.json"]],
      ["multi-store-identity-candidate-70-2026-11-28",["70-game expansion receipts","docs/REVIEWED_MIXED_70.md"],["Four additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-11-28b.json"]],
      ["multi-store-identity-candidate-74-2026-11-28",["74-game expansion receipts","docs/REVIEWED_MIXED_74.md"],["Four additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-11-28c.json"]],
      ["multi-store-identity-candidate-78-2026-11-29",["78-game expansion receipts","docs/REVIEWED_MIXED_78.md"],["Four additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-11-29.json"]],
      ["multi-store-identity-candidate-84-2026-11-29",["84-game expansion receipts","docs/REVIEWED_MIXED_84.md"],["Six additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-11-29b.json"]],
      ["multi-store-identity-candidate-87-2026-11-29",["87-game expansion receipts","docs/REVIEWED_MIXED_87.md"],["Three additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-11-29c.json"]],
      ["multi-store-identity-candidate-90-2026-11-30",["90-game expansion receipts","docs/REVIEWED_MIXED_90.md"],["Three additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-11-30a.json"]],
      ["multi-store-identity-candidate-95-2026-12-01",["95-game expansion receipts","docs/REVIEWED_MIXED_95.md"],["Five additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-12-01a.json"]],
      ["multi-store-identity-candidate-101-2026-12-01",["101-game expansion receipts","docs/REVIEWED_MIXED_101.md"],["Six additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-12-01b.json"]],
      ["multi-store-identity-candidate-104-2026-12-01",["104-game expansion receipts","docs/REVIEWED_MIXED_104.md"],["Three additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-12-01c.json"]],
      ["multi-store-identity-candidate-107-2026-12-02",["107-game expansion receipts","docs/REVIEWED_MIXED_107.md"],["Three additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-12-02a.json"]],
      ["multi-store-identity-candidate-110-2026-12-02",["110-game expansion receipts","docs/REVIEWED_MIXED_110.md"],["Three additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-12-02b.json"]],
      ["multi-store-identity-candidate-112-2026-12-02",["112-game expansion receipts","docs/REVIEWED_MIXED_112.md"],["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-12-02c.json"]],
      ["multi-store-identity-candidate-115-2026-12-03",["115-game expansion receipts","docs/REVIEWED_MIXED_115.md"],["Three additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-12-03a.json"]],
      ["multi-store-identity-candidate-116-2026-12-03",["116-game expansion receipts","docs/REVIEWED_MIXED_116.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-2026-12-03b.json"]],
      ["multi-store-identity-candidate-119-2026-12-03",["119-game expansion receipts","docs/REVIEWED_MIXED_119.md"],["Three additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-12-03c.json"]],
      ["multi-store-identity-candidate-121-2026-12-04",["121-game expansion receipts","docs/REVIEWED_MIXED_121.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-12-04.json"]],
      ["multi-store-identity-candidate-122-2026-12-04",["122-game expansion receipts","docs/REVIEWED_MIXED_122.md"],["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-122-2026-12-04.json"],["Existing-game storefront enrichment","examples/reviewed-store-enrichment-2026-12-04.json"]],
      ["multi-store-identity-candidate-125-2026-12-04",["125-game expansion receipts","docs/REVIEWED_MIXED_125.md"],["Three additional reviewed Steam receipts","examples/reviewed-mixed-batch-125-2026-12-04.json"]],
      ["multi-store-identity-candidate-127-2026-12-05",["127-game expansion receipts","docs/REVIEWED_MIXED_127.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-127-2026-12-05.json"],["Existing-game alternate-title enrichment","examples/reviewed-alias-enrichment-2026-12-05.json"]],
      ["multi-store-identity-alias-enrichment-127-2026-12-05",["Cyrillic title enrichment","docs/REVIEWED_ALIAS_127_CYRILLIC.md"],["Reviewed Cyrillic title receipt","examples/reviewed-alias-enrichment-127-cyrillic-2026-12-05.json"]],
      ["multi-store-identity-candidate-129-2026-12-05",["129-game expansion receipts","docs/REVIEWED_MIXED_129.md"],["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-129-2026-12-05.json"]],
      ["multi-store-identity-candidate-131-2026-12-06",["131-game expansion receipts","docs/REVIEWED_MIXED_131.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-131-2026-12-06.json"]],
      ["multi-store-identity-candidate-133-2026-12-06",["133-game expansion receipts","docs/REVIEWED_MIXED_133.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-133-2026-12-06.json"]],
      ["multi-store-identity-candidate-134-2026-12-06",["134-game expansion receipts","docs/REVIEWED_MIXED_134.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-134-2026-12-06.json"]],
      ["multi-store-identity-candidate-135-2026-12-07",["135-game expansion receipts","docs/REVIEWED_MIXED_135.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-135-2026-12-07.json"]],
      ["multi-store-identity-candidate-137-2026-12-07",["137-game expansion receipts","docs/REVIEWED_MIXED_137.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-137-2026-12-07.json"]],
      ["multi-store-identity-candidate-138-2026-12-07",["138-game expansion receipts","docs/REVIEWED_MIXED_138.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-138-2026-12-07.json"]],
      ["multi-store-identity-candidate-140-2026-12-08",["140-game expansion receipts","docs/REVIEWED_MIXED_140.md"],["Two additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-140-2026-12-08.json"]],
      ["multi-store-identity-candidate-142-2026-12-08",["142-game expansion receipts","docs/REVIEWED_MIXED_142.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-142-2026-12-08.json"]],
      ["multi-store-identity-candidate-144-2026-12-09",["144-game expansion receipts","docs/REVIEWED_MIXED_144.md"],["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-144-2026-12-09.json"]],
      ["multi-store-identity-candidate-146-2026-12-09",["146-game expansion receipts","docs/REVIEWED_MIXED_146.md"],["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-146-2026-12-09.json"]],
      ["multi-store-identity-candidate-148-2026-12-10",["148-game expansion receipts","docs/REVIEWED_MIXED_148.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-148-2026-12-10.json"]],
      ["multi-store-identity-candidate-150-2026-12-10",["150-game expansion receipts","docs/REVIEWED_MIXED_150.md"],["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-150-2026-12-10.json"]],
      ["multi-store-identity-candidate-151-2026-12-10",["151-game expansion receipts","docs/REVIEWED_MIXED_151.md"],["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-151-2026-12-10.json"]],
      ["multi-store-identity-candidate-152-2026-12-11",["152-game expansion receipts","docs/REVIEWED_MIXED_152.md"],["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-152-2026-12-11.json"]],
      ["multi-store-identity-candidate-155-2026-12-11",["155-game expansion receipts","docs/REVIEWED_MIXED_155.md"],["Three additional reviewed Steam receipts","examples/reviewed-mixed-batch-155-2026-12-11.json"]],
      ["multi-store-identity-candidate-156-2026-12-11",["156-game expansion receipts","docs/REVIEWED_MIXED_156.md"],["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-156-2026-12-11.json"]],
      ["multi-store-identity-candidate-157-2026-12-12",["157-game expansion receipts","docs/REVIEWED_MIXED_157.md"],["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-157-2026-12-12.json"]],
      ["multi-store-identity-candidate-158-2026-12-12",["158-game expansion receipts","docs/REVIEWED_MIXED_158.md"],["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-158-2026-12-12.json"]],
      ["multi-store-identity-candidate-159-2026-12-12",["159-game expansion receipts","docs/REVIEWED_MIXED_159.md"],["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-159-2026-12-12.json"]],
      ["multi-store-identity-candidate-161-2026-12-12",["161-game expansion receipts","docs/REVIEWED_MIXED_161.md"],["Two additional reviewed mixed storefront receipts","examples/reviewed-mixed-batch-161-2026-12-12.json"]],
      ["multi-store-identity-candidate-162-2026-12-13",["162-game expansion receipts","docs/REVIEWED_MIXED_162.md"],["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-162-2026-12-13.json"]],
      ["multi-store-identity-candidate-166-2026-12-13",["166-game expansion receipts","docs/REVIEWED_MIXED_166.md"],["Four additional reviewed Steam receipts","examples/reviewed-mixed-batch-166-2026-12-13.json"]],
      ["multi-store-identity-candidate-168-2026-12-13",["168-game expansion receipts","docs/REVIEWED_MIXED_168.md"],["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-168-2026-12-13.json"]],
      ["multi-store-identity-candidate-171-2026-12-15",["171-game expansion receipts","docs/REVIEWED_MIXED_171.md"],["Three additional reviewed Steam receipts","examples/reviewed-mixed-batch-171-2026-12-15.json"]],
      ["multi-store-identity-candidate-174-2026-12-15",["174-game expansion receipts","docs/REVIEWED_MIXED_174.md"],["Three additional reviewed Steam receipts","examples/reviewed-mixed-batch-174-2026-12-15.json"]],
      ["multi-store-identity-candidate-175-2026-12-16",["175-game expansion receipts","docs/REVIEWED_MIXED_175.md"],["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-175-2026-12-16.json"]],
      ["multi-store-identity-candidate-177-2026-12-16",["177-game expansion receipts","docs/REVIEWED_MIXED_177.md"],["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-177-2026-12-16.json"]],
      ["multi-store-identity-candidate-178-2026-12-16",["178-game expansion receipts","docs/REVIEWED_MIXED_178.md"],["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-178-2026-12-16.json"]],
      ["multi-store-identity-candidate-181-2026-12-17",["181-game expansion receipts","docs/REVIEWED_MIXED_181.md"],["Three additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-181-2026-12-17.json"]],
      ["multi-store-identity-candidate-182-2026-12-17",["182-game expansion receipts","docs/REVIEWED_MIXED_182.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-182-2026-12-17.json"]],
      ["multi-store-identity-candidate-183-2026-12-17",["183-game expansion receipts","docs/REVIEWED_MIXED_183.md"],["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-183-2026-12-17.json"]],
      ["multi-store-identity-candidate-185-2026-12-18",["185-game expansion receipts","docs/REVIEWED_MIXED_185.md"],["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-185-2026-12-18.json"]],
      ["multi-store-identity-candidate-186-2026-12-18",["186-game expansion receipts","docs/REVIEWED_MIXED_186.md"],["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-186-2026-12-18.json"]],
      ["multi-store-identity-candidate-187-2026-12-18",["187-game expansion receipts","docs/REVIEWED_MIXED_187.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-187-2026-12-18.json"]],
      ["multi-store-identity-candidate-189-2026-12-19",["189-game expansion receipts","docs/REVIEWED_MIXED_189.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-189-2026-12-19.json"]],
      ["multi-store-identity-candidate-190-2026-12-20",["190-game expansion receipts","docs/REVIEWED_MIXED_190.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-190-2026-12-20.json"]],
      ["multi-store-identity-candidate-191-2026-12-20",["191-game expansion receipts","docs/REVIEWED_MIXED_191.md"],["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-191-2026-12-20.json"]],
      ["multi-store-identity-candidate-192-2026-12-20",["192-game expansion receipts","docs/REVIEWED_MIXED_192.md"],["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-192-2026-12-20.json"]],
      ["multi-store-identity-candidate-194-2026-12-21",["194-game expansion receipts","docs/REVIEWED_MIXED_194.md"],["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-194-2026-12-21.json"]],
      ["multi-store-identity-candidate-195-2026-12-22",["195-game expansion receipts","docs/REVIEWED_MIXED_195.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-195-2026-12-22.json"]],
      ["multi-store-identity-candidate-196-2026-12-23",["196-game expansion receipts","docs/REVIEWED_MIXED_196.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-196-2026-12-23.json"]],
      ["multi-store-identity-candidate-198-2026-12-23",["198-game expansion receipts","docs/REVIEWED_MIXED_198.md"],["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-198-2026-12-23.json"]],
      ["multi-store-identity-candidate-200-2026-12-23",["200-game expansion receipts","docs/REVIEWED_MIXED_200.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-200-2026-12-23.json"]],
      ["multi-store-identity-candidate-201-2026-12-24",["201-game expansion receipts","docs/REVIEWED_MIXED_201.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-201-2026-12-24.json"]],
      ["multi-store-identity-candidate-203-2026-12-24",["203-game expansion receipts","docs/REVIEWED_MIXED_203.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-203-2026-12-24.json"]],
      ["multi-store-identity-candidate-204-2026-12-26",["204-game expansion receipts","docs/REVIEWED_MIXED_204.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-204-2026-12-26.json"]],
      ["multi-store-identity-candidate-206-2026-12-26",["206-game expansion receipts","docs/REVIEWED_MIXED_206.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-206-2026-12-26.json"]],
      ["multi-store-identity-candidate-207-2026-12-26",["207-game expansion receipts","docs/REVIEWED_MIXED_207.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-207-2026-12-26.json"]],
      ["multi-store-identity-candidate-208-2026-12-27",["208-game expansion receipts","docs/REVIEWED_MIXED_208.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-208-2026-12-27.json"]],
      ["multi-store-identity-candidate-209-2026-12-27",["209-game expansion receipts","docs/REVIEWED_MIXED_209.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-209-2026-12-27.json"]],
      ["multi-store-identity-candidate-210-2026-12-27",["210-game expansion receipts","docs/REVIEWED_MIXED_210.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-210-2026-12-27.json"]],
      ["multi-store-identity-candidate-212-2026-12-28",["212-game expansion receipts","docs/REVIEWED_MIXED_212.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-212-2026-12-28.json"]],
      ["multi-store-identity-candidate-213-2026-12-28",["213-game expansion receipts","docs/REVIEWED_MIXED_213.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-213-2026-12-28.json"]],
      ["multi-store-identity-candidate-214-2026-12-28",["214-game expansion receipts","docs/REVIEWED_MIXED_214.md"],["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-214-2026-12-28.json"]],
      ["multi-store-identity-candidate-216-2026-12-28",["216-game expansion receipts","docs/REVIEWED_MIXED_216.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-216-2026-12-28.json"]],
      ["multi-store-identity-candidate-218-2026-12-29",["218-game expansion receipts","docs/REVIEWED_MIXED_218.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-218-2026-12-29.json"]],
      ["multi-store-identity-candidate-220-2026-12-29",["220-game expansion receipts","docs/REVIEWED_MIXED_220.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-220-2026-12-29.json"]],
      ["multi-store-identity-candidate-221-2026-12-29",["221-game expansion receipts","docs/REVIEWED_MIXED_221.md"],["One additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-221-2026-12-29.json"]],
      ["multi-store-identity-candidate-223-2026-12-30",["223-game expansion receipts","docs/REVIEWED_MIXED_223.md"],["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-223-2026-12-30.json"]],
      ["multi-store-identity-candidate-225-2026-12-30",["225-game expansion receipts","docs/REAL_EXPANSION_225.md"]],
      ["multi-store-identity-candidate-235-2026-12-30",["235-game expansion receipts","docs/REVIEWED_MIXED_235.md"],["Ten additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-235-2026-12-30.json"]],
      ["multi-store-identity-candidate-241-2026-12-31",["241-game expansion receipts","docs/REVIEWED_MIXED_241.md"],["Six additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-241-2026-12-31.json"]],
      ["multi-store-identity-candidate-246-2026-12-31",["246-game expansion receipts","docs/REVIEWED_MIXED_246.md"],["Five additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-246-2026-12-31.json"]],
      ["multi-store-identity-candidate-249-2026-12-31",["249-game expansion receipts","docs/REVIEWED_MIXED_249.md"],["Three additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-249-2026-12-31.json"]],
      ["multi-store-identity-candidate-252-2027-01-01",["252-game expansion receipts","docs/REVIEWED_MIXED_252.md"],["Three additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-252-2027-01-01.json"]],
      ["multi-store-identity-candidate-256-2027-01-01",["256-game expansion receipts","docs/REVIEWED_MIXED_256.md"],["Four additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-256-2027-01-01.json"]],
      ["multi-store-identity-candidate-260-2027-01-01",["260-game expansion receipts","docs/REVIEWED_MIXED_260.md"],["Four additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-260-2027-01-01.json"]],
      ["multi-store-identity-candidate-264-2027-01-02",["264-game expansion receipts","docs/REVIEWED_MIXED_264.md"],["Four additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-264-2027-01-02.json"]],
      ["multi-store-identity-candidate-267-2027-01-02",["267-game expansion receipts","docs/REVIEWED_MIXED_267.md"],["Three additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-267-2027-01-02.json"]]
    ],
    "suffix": [["Dreven Games storefronts","docs/STOREFRONTS.md"]]
  };
  // END CATALOG RECEIPT TABLE
  const history = receiptTable.history;
  const releaseIndex = history.findIndex(([id]) => id === CATALOG_VERSION);
  if (releaseIndex === -1) return null;
  const base = catalogReceiptBase();
  const row = element("span", undefined, "source-receipts");
  row.append("Snapshot field receipts: ");
  const references = [
    ...receiptTable.prefix,
    ...history.slice(0, releaseIndex + 1).flatMap(([, ...receipts]) => receipts),
    ...receiptTable.suffix,
  ];
  for (const [index, [label, path]] of references.entries()) {
    if (index) row.append("; ");
    const link = element("a", label);
    link.href = base + path;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    row.append(link);
  }
  return row;
}
// Inspect source-backed favorite facts before changing weights. This does not
// upgrade missing genre/mechanic/coop evidence or change recommendation scores.
function renderBasketEvidence(game) {
  if (syntheticCatalog) return null;
  const details = element("details", undefined, "basket-evidence");
  details.append(element("summary", `Inspect evidence for ${game.name}`));
  const steamBatchReceipt = new Map([
    ["wikidata-cc0-multi-store-genre-pilot-35-2026-11-24", "examples/reviewed-steam-batch-2026-11-24.json"],
    ["wikidata-cc0-multi-store-genre-pilot-51-2026-11-25", "examples/reviewed-steam-batch-2026-11-25.json"],
  ]).get(game.sourceId);
  const mixedReceipt = new Map([
    ["reviewed-mixed-multi-store-identity-candidate-235-2026-12-30-incrementaldb-game.antimatter-dimensions", { identity: "https://www.incrementaldb.com/game/antimatter-dimensions", release: "https://store.steampowered.com/app/1399720", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-235-2026-12-30.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-235-2026-12-30-incrementaldb-game.auris-promotion", { identity: "https://www.incrementaldb.com/game/auris-promotion", release: "https://koreanois.itch.io/auris-promotion", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-235-2026-12-30.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-235-2026-12-30-incrementaldb-game.cookie-clicker", { identity: "https://www.incrementaldb.com/game/cookie-clicker", release: "https://store.steampowered.com/app/1454400", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-235-2026-12-30.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-235-2026-12-30-incrementaldb-game.leaf-blower-revolution", { identity: "https://www.incrementaldb.com/game/leaf-blower-revolution", release: "https://store.steampowered.com/app/1468260", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-235-2026-12-30.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-235-2026-12-30-incrementaldb-game.ngu-idle", { identity: "https://www.incrementaldb.com/game/ngu-idle", release: "https://store.steampowered.com/app/1147690", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-235-2026-12-30.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-235-2026-12-30-incrementaldb-game.pixelgrab", { identity: "https://www.incrementaldb.com/game/pixelgrab", release: "https://mirakos.itch.io/pixelgrab", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-235-2026-12-30.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-235-2026-12-30-incrementaldb-game.purrgatory", { identity: "https://www.incrementaldb.com/game/purrgatory", release: "https://ducktourage.itch.io/purrgatory", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-235-2026-12-30.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-235-2026-12-30-incrementaldb-game.stockedup-farm", { identity: "https://www.incrementaldb.com/game/stockedup-farm", release: "https://boxdudestudio.itch.io/stockedup-farm", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-235-2026-12-30.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-235-2026-12-30-incrementaldb-game.tiny-idle-reborn", { identity: "https://www.incrementaldb.com/game/tiny-idle-reborn", release: "https://runthemc.itch.io/tiny-idle-reborn", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-235-2026-12-30.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-235-2026-12-30-incrementaldb-game.trimps", { identity: "https://www.incrementaldb.com/game/trimps", release: "https://store.steampowered.com/app/1877960", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-235-2026-12-30.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-241-2026-12-31-incrementaldb-game.clicker-heroes", { identity: "https://www.incrementaldb.com/game/clicker-heroes", release: "https://store.steampowered.com/app/363970", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-241-2026-12-31.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-241-2026-12-31-incrementaldb-game.farmer-against-potatoes-idle", { identity: "https://www.incrementaldb.com/game/farmer-against-potatoes-idle", release: "https://store.steampowered.com/app/1535560", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-241-2026-12-31.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-241-2026-12-31-incrementaldb-game.idle-slayer", { identity: "https://www.incrementaldb.com/game/idle-slayer", release: "https://store.steampowered.com/app/1353300", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-241-2026-12-31.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-241-2026-12-31-incrementaldb-game.idle-spiral", { identity: "https://www.incrementaldb.com/game/idle-spiral", release: "https://store.steampowered.com/app/1827980", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-241-2026-12-31.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-241-2026-12-31-incrementaldb-game.incremental-epic-hero-2", { identity: "https://www.incrementaldb.com/game/incremental-epic-hero-2", release: "https://store.steampowered.com/app/1690710", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-241-2026-12-31.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-241-2026-12-31-incrementaldb-game.revolution-idle", { identity: "https://www.incrementaldb.com/game/revolution-idle", release: "https://store.steampowered.com/app/2763740", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-241-2026-12-31.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-246-2026-12-31-incrementaldb-game.adventure-capitalist", { identity: "https://www.incrementaldb.com/game/adventure-capitalist", release: "https://store.steampowered.com/app/346900", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-246-2026-12-31.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-246-2026-12-31-incrementaldb-game.idle-wizard", { identity: "https://www.incrementaldb.com/game/idle-wizard", release: "https://store.steampowered.com/app/992070", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-246-2026-12-31.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-246-2026-12-31-incrementaldb-game.mr-mine", { identity: "https://www.incrementaldb.com/game/mr-mine", release: "https://store.steampowered.com/app/1397920", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-246-2026-12-31.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-246-2026-12-31-incrementaldb-game.time-clickers", { identity: "https://www.incrementaldb.com/game/time-clickers", release: "https://store.steampowered.com/app/385770", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-246-2026-12-31.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-246-2026-12-31-incrementaldb-game.time-warpers", { identity: "https://www.incrementaldb.com/game/time-warpers", release: "https://store.steampowered.com/app/676500", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-246-2026-12-31.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-249-2026-12-31-incrementaldb-game.cell-to-singularity-evolution-never-ends", { identity: "https://www.incrementaldb.com/game/cell-to-singularity-evolution-never-ends", release: "https://store.steampowered.com/app/977400", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-249-2026-12-31.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-249-2026-12-31-incrementaldb-game.finn-dorsets-institute-for-livestock-replication", { identity: "https://www.incrementaldb.com/game/finn-dorsets-institute-for-livestock-replication", release: "https://store.steampowered.com/app/3135530", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-249-2026-12-31.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-249-2026-12-31-incrementaldb-game.idleon-the-idle-mmo", { identity: "https://www.incrementaldb.com/game/idleon-the-idle-mmo", release: "https://store.steampowered.com/app/1476970", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-249-2026-12-31.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-252-2027-01-01-incrementaldb-game.idle-bouncer", { identity: "https://www.incrementaldb.com/game/idle-bouncer", release: "https://store.steampowered.com/app/697610", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-252-2027-01-01.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-252-2027-01-01-incrementaldb-game.idle-skilling", { identity: "https://www.incrementaldb.com/game/idle-skilling", release: "https://store.steampowered.com/app/1048370", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-252-2027-01-01.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-252-2027-01-01-incrementaldb-game.idle-superpowers", { identity: "https://www.incrementaldb.com/game/idle-superpowers", release: "https://store.steampowered.com/app/1831980", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-252-2027-01-01.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-256-2027-01-01-incrementaldb-game.creature-card-idle", { identity: "https://www.incrementaldb.com/game/creature-card-idle", release: "https://store.steampowered.com/app/1188260", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-256-2027-01-01.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-256-2027-01-01-incrementaldb-game.idle-dice", { identity: "https://www.incrementaldb.com/game/idle-dice", release: "https://play.google.com/store/apps/details?id=de.lutsgames.idle_dice", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-256-2027-01-01.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-256-2027-01-01-incrementaldb-game.idle-fields", { identity: "https://www.incrementaldb.com/game/idle-fields", release: "https://store.steampowered.com/app/1807570", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-256-2027-01-01.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-256-2027-01-01-incrementaldb-game.wizard-and-minion-idle", { identity: "https://www.incrementaldb.com/game/wizard-and-minion-idle", release: "https://store.steampowered.com/app/1011510", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-256-2027-01-01.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-260-2027-01-01-incrementaldb-game.idle-breakout", { identity: "https://www.incrementaldb.com/game/idle-breakout", release: "https://kodiqi.itch.io/idle-breakout", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-260-2027-01-01.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-260-2027-01-01-incrementaldb-game.idlemon", { identity: "https://www.incrementaldb.com/game/idlemon", release: "https://store.steampowered.com/app/4122700", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-260-2027-01-01.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-260-2027-01-01-incrementaldb-game.pibcremental", { identity: "https://www.incrementaldb.com/game/pibcremental", release: "https://store.steampowered.com/app/4573090", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-260-2027-01-01.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-260-2027-01-01-incrementaldb-game.yollen", { identity: "https://www.incrementaldb.com/game/yollen", release: "https://store.steampowered.com/app/3721490", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-260-2027-01-01.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-264-2027-01-02-incrementaldb-game.grape-stomper", { identity: "https://www.incrementaldb.com/game/grape-stomper", release: "https://store.steampowered.com/app/4634150", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-264-2027-01-02.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-264-2027-01-02-incrementaldb-game.make-me-happy", { identity: "https://www.incrementaldb.com/game/make-me-happy", release: "https://f-leroux.itch.io/make-me-happy", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-264-2027-01-02.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-264-2027-01-02-incrementaldb-game.potato-please", { identity: "https://www.incrementaldb.com/game/potato-please", release: "https://store.steampowered.com/app/5266240", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-264-2027-01-02.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-264-2027-01-02-incrementaldb-game.sunchaser", { identity: "https://www.incrementaldb.com/game/sunchaser", release: "https://wiredpixels.itch.io/sunchaser", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-264-2027-01-02.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-267-2027-01-02-incrementaldb-game.dig-n-fight", { identity: "https://www.incrementaldb.com/game/dig-n-fight", release: "https://store.steampowered.com/app/4486230", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-267-2027-01-02.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-267-2027-01-02-incrementaldb-game.goblin-must-clean", { identity: "https://www.incrementaldb.com/game/goblin-must-clean", release: "https://store.steampowered.com/app/5524610", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-267-2027-01-02.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-267-2027-01-02-incrementaldb-game.moonlit-falls", { identity: "https://www.incrementaldb.com/game/moonlit-falls", release: "https://cgreyice.itch.io/moonlit-falls", wikidata: false, identityLabel: "Inspect IncrementalDB identity", receipt: "examples/reviewed-mixed-batch-267-2027-01-02.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-134-2026-12-06-wikidata-q6392377", { identity: "https://www.wikidata.org/wiki/Q6392377", release: "https://store.steampowered.com/app/231200", wikidata: true, receipt: "examples/reviewed-mixed-batch-134-2026-12-06.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-135-2026-12-07-wikidata-q64845244", { identity: "https://www.wikidata.org/wiki/Q64845244", release: "https://store.steampowered.com/app/774201", wikidata: true, receipt: "examples/reviewed-mixed-batch-135-2026-12-07.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-137-2026-12-07-wikidata-q66759545", { identity: "https://www.wikidata.org/wiki/Q66759545", release: "https://store.steampowered.com/app/963000", wikidata: true, receipt: "examples/reviewed-mixed-batch-137-2026-12-07.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-137-2026-12-07-wikidata-q85762191", { identity: "https://www.wikidata.org/wiki/Q85762191", release: "https://store.steampowered.com/app/1047220", wikidata: true, receipt: "examples/reviewed-mixed-batch-137-2026-12-07.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-138-2026-12-07-wikidata-q114798749", { identity: "https://www.wikidata.org/wiki/Q114798749", release: "https://store.steampowered.com/app/1171320", wikidata: true, receipt: "examples/reviewed-mixed-batch-138-2026-12-07.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-140-2026-12-08-wikidata-q17985365", { identity: "https://www.wikidata.org/wiki/Q17985365", release: "https://store.steampowered.com/app/381780", wikidata: true, receipt: "examples/reviewed-mixed-batch-140-2026-12-08.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-140-2026-12-08-wikidata-q123755780", { identity: "https://www.wikidata.org/wiki/Q123755780", release: "https://store.steampowered.com/app/1240060", wikidata: true, receipt: "examples/reviewed-mixed-batch-140-2026-12-08.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-142-2026-12-08-wikidata-q107089412", { identity: "https://www.wikidata.org/wiki/Q107089412", release: "https://store.steampowered.com/app/1546920", wikidata: true, receipt: "examples/reviewed-mixed-batch-142-2026-12-08.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-142-2026-12-08-wikidata-q133264078", { identity: "https://www.wikidata.org/wiki/Q133264078", release: "https://store.steampowered.com/app/2963890", wikidata: true, receipt: "examples/reviewed-mixed-batch-142-2026-12-08.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-144-2026-12-09-wikidata-q677869", { identity: "https://www.wikidata.org/wiki/Q677869", release: "https://store.steampowered.com/app/203770", wikidata: true, receipt: "examples/reviewed-mixed-batch-144-2026-12-09.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-144-2026-12-09-wikidata-q30095053", { identity: "https://www.wikidata.org/wiki/Q30095053", release: "https://store.steampowered.com/app/392110", wikidata: true, receipt: "examples/reviewed-mixed-batch-144-2026-12-09.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-146-2026-12-09-wikidata-q18215873", { identity: "https://www.wikidata.org/wiki/Q18215873", release: "https://store.steampowered.com/app/289130", wikidata: true, receipt: "examples/reviewed-mixed-batch-146-2026-12-09.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-146-2026-12-09-wikidata-q18642577", { identity: "https://www.wikidata.org/wiki/Q18642577", release: "https://store.steampowered.com/app/249050", wikidata: true, receipt: "examples/reviewed-mixed-batch-146-2026-12-09.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-148-2026-12-10-wikidata-q120914665", { identity: "https://www.wikidata.org/wiki/Q120914665", release: "https://store.steampowered.com/app/1584940", wikidata: true, receipt: "examples/reviewed-mixed-batch-148-2026-12-10.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-148-2026-12-10-wikidata-q122376793", { identity: "https://www.wikidata.org/wiki/Q122376793", release: "https://store.steampowered.com/app/1764390", wikidata: true, receipt: "examples/reviewed-mixed-batch-148-2026-12-10.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-150-2026-12-10-wikidata-q27870279", { identity: "https://www.wikidata.org/wiki/Q27870279", release: "https://store.steampowered.com/app/444090", wikidata: true, receipt: "examples/reviewed-mixed-batch-150-2026-12-10.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-150-2026-12-10-wikidata-q94278229", { identity: "https://www.wikidata.org/wiki/Q94278229", release: "https://store.steampowered.com/app/597180", wikidata: true, receipt: "examples/reviewed-mixed-batch-150-2026-12-10.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-151-2026-12-10-wikidata-q107010339", { identity: "https://www.wikidata.org/wiki/Q107010339", release: "https://store.steampowered.com/app/909660", wikidata: true, receipt: "examples/reviewed-mixed-batch-151-2026-12-10.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-152-2026-12-11-wikidata-q53776357", { identity: "https://www.wikidata.org/wiki/Q53776357", release: "https://store.steampowered.com/app/859580", wikidata: true, receipt: "examples/reviewed-mixed-batch-152-2026-12-11.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-155-2026-12-11-wikidata-q24860679", { identity: "https://www.wikidata.org/wiki/Q24860679", release: "https://store.steampowered.com/app/310470", wikidata: true, receipt: "examples/reviewed-mixed-batch-155-2026-12-11.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-155-2026-12-11-wikidata-q29888270", { identity: "https://www.wikidata.org/wiki/Q29888270", release: "https://store.steampowered.com/app/352550", wikidata: true, receipt: "examples/reviewed-mixed-batch-155-2026-12-11.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-155-2026-12-11-wikidata-q55080149", { identity: "https://www.wikidata.org/wiki/Q55080149", release: "https://store.steampowered.com/app/352720", wikidata: true, receipt: "examples/reviewed-mixed-batch-155-2026-12-11.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-156-2026-12-11-wikidata-q57341332", { identity: "https://www.wikidata.org/wiki/Q57341332", release: "https://store.steampowered.com/app/573120", wikidata: true, receipt: "examples/reviewed-mixed-batch-156-2026-12-11.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-157-2026-12-12-wikidata-q39059386", { identity: "https://www.wikidata.org/wiki/Q39059386", release: "https://store.steampowered.com/app/640820", wikidata: true, receipt: "examples/reviewed-mixed-batch-157-2026-12-12.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-158-2026-12-12-wikidata-q2666353", { identity: "https://www.wikidata.org/wiki/Q2666353", release: "https://store.steampowered.com/app/48700", wikidata: true, receipt: "examples/reviewed-mixed-batch-158-2026-12-12.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-159-2026-12-12-wikidata-q122823101", { identity: "https://www.wikidata.org/wiki/Q122823101", release: "https://store.steampowered.com/app/1219950", wikidata: true, receipt: "examples/reviewed-mixed-batch-159-2026-12-12.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-161-2026-12-12-wikidata-q580794", { identity: "https://www.wikidata.org/wiki/Q580794", release: "https://store.steampowered.com/app/225260", wikidata: true, receipt: "examples/reviewed-mixed-batch-161-2026-12-12.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-161-2026-12-12-wikidata-q120732099", { identity: "https://www.wikidata.org/wiki/Q120732099", release: "https://store.steampowered.com/app/1730250", wikidata: true, receipt: "examples/reviewed-mixed-batch-161-2026-12-12.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-162-2026-12-13-wikidata-q122379202", { identity: "https://www.wikidata.org/wiki/Q122379202", release: "https://store.steampowered.com/app/1707650", wikidata: true, receipt: "examples/reviewed-mixed-batch-162-2026-12-13.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-166-2026-12-13-wikidata-q19824691", { identity: "https://www.wikidata.org/wiki/Q19824691", release: "https://store.steampowered.com/app/266510", wikidata: true, receipt: "examples/reviewed-mixed-batch-166-2026-12-13.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-166-2026-12-13-wikidata-q52521135", { identity: "https://www.wikidata.org/wiki/Q52521135", release: "https://store.steampowered.com/app/492720", wikidata: true, receipt: "examples/reviewed-mixed-batch-166-2026-12-13.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-166-2026-12-13-wikidata-q71457380", { identity: "https://www.wikidata.org/wiki/Q71457380", release: "https://store.steampowered.com/app/378720", wikidata: true, receipt: "examples/reviewed-mixed-batch-166-2026-12-13.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-166-2026-12-13-wikidata-q839088", { identity: "https://www.wikidata.org/wiki/Q839088", release: "https://store.steampowered.com/app/10500", wikidata: true, receipt: "examples/reviewed-mixed-batch-166-2026-12-13.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-168-2026-12-13-wikidata-q110439513", { identity: "https://www.wikidata.org/wiki/Q110439513", release: "https://store.steampowered.com/app/1094520", wikidata: true, receipt: "examples/reviewed-mixed-batch-168-2026-12-13.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-168-2026-12-13-wikidata-q26791591", { identity: "https://www.wikidata.org/wiki/Q26791591", release: "https://store.steampowered.com/app/423580", wikidata: true, receipt: "examples/reviewed-mixed-batch-168-2026-12-13.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-171-2026-12-15-wikidata-q112171143", { identity: "https://www.wikidata.org/wiki/Q112171143", release: "https://store.steampowered.com/app/955900", wikidata: true, receipt: "examples/reviewed-mixed-batch-171-2026-12-15.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-171-2026-12-15-wikidata-q113842806", { identity: "https://www.wikidata.org/wiki/Q113842806", release: "https://store.steampowered.com/app/1874490", wikidata: true, receipt: "examples/reviewed-mixed-batch-171-2026-12-15.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-171-2026-12-15-wikidata-q22947371", { identity: "https://www.wikidata.org/wiki/Q22947371", release: "https://store.steampowered.com/app/394310", wikidata: true, receipt: "examples/reviewed-mixed-batch-171-2026-12-15.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-174-2026-12-15-wikidata-q109301883", { identity: "https://www.wikidata.org/wiki/Q109301883", release: "https://store.steampowered.com/app/469600", wikidata: true, receipt: "examples/reviewed-mixed-batch-174-2026-12-15.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-174-2026-12-15-wikidata-q16672675", { identity: "https://www.wikidata.org/wiki/Q16672675", release: "https://store.steampowered.com/app/222730", wikidata: true, receipt: "examples/reviewed-mixed-batch-174-2026-12-15.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-174-2026-12-15-wikidata-q29580179", { identity: "https://www.wikidata.org/wiki/Q29580179", release: "https://store.steampowered.com/app/445190", wikidata: true, receipt: "examples/reviewed-mixed-batch-174-2026-12-15.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-175-2026-12-16-wikidata-q60676089", { identity: "https://www.wikidata.org/wiki/Q60676089", release: "https://store.steampowered.com/app/718850", wikidata: true, receipt: "examples/reviewed-mixed-batch-175-2026-12-16.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-177-2026-12-16-wikidata-q100389254", { identity: "https://www.wikidata.org/wiki/Q100389254", release: "https://store.steampowered.com/app/1115690", wikidata: true, receipt: "examples/reviewed-mixed-batch-177-2026-12-16.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-177-2026-12-16-wikidata-q108301581", { identity: "https://www.wikidata.org/wiki/Q108301581", release: "https://store.steampowered.com/app/1229460", wikidata: true, receipt: "examples/reviewed-mixed-batch-177-2026-12-16.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-178-2026-12-16-wikidata-q111127243", { identity: "https://www.wikidata.org/wiki/Q111127243", release: "https://store.steampowered.com/app/1337890", wikidata: true, receipt: "examples/reviewed-mixed-batch-178-2026-12-16.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-181-2026-12-17-wikidata-q105683340", { identity: "https://www.wikidata.org/wiki/Q105683340", release: "https://store.steampowered.com/app/1282730", wikidata: true, receipt: "examples/reviewed-mixed-batch-181-2026-12-17.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-181-2026-12-17-wikidata-q122234668", { identity: "https://www.wikidata.org/wiki/Q122234668", release: "https://store.steampowered.com/app/1931770", wikidata: true, receipt: "examples/reviewed-mixed-batch-181-2026-12-17.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-181-2026-12-17-wikidata-q21152203", { identity: "https://www.wikidata.org/wiki/Q21152203", release: "https://store.steampowered.com/app/346010", wikidata: true, receipt: "examples/reviewed-mixed-batch-181-2026-12-17.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-182-2026-12-17-wikidata-q56162146", { identity: "https://www.wikidata.org/wiki/Q56162146", release: "https://store.steampowered.com/app/1769170", wikidata: true, receipt: "examples/reviewed-mixed-batch-182-2026-12-17.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-183-2026-12-17-wikidata-q30894439", { identity: "https://www.wikidata.org/wiki/Q30894439", release: "https://store.steampowered.com/app/456670", wikidata: true, receipt: "examples/reviewed-mixed-batch-183-2026-12-17.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-185-2026-12-18-wikidata-q106315921", { identity: "https://www.wikidata.org/wiki/Q106315921", release: "https://store.steampowered.com/app/1458100", wikidata: true, receipt: "examples/reviewed-mixed-batch-185-2026-12-18.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-185-2026-12-18-wikidata-q97482452", { identity: "https://www.wikidata.org/wiki/Q97482452", release: "https://store.steampowered.com/app/1410710", wikidata: true, receipt: "examples/reviewed-mixed-batch-185-2026-12-18.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-186-2026-12-18-wikidata-q118370017", { identity: "https://www.wikidata.org/wiki/Q118370017", release: "https://store.steampowered.com/app/1875060", wikidata: true, receipt: "examples/reviewed-mixed-batch-186-2026-12-18.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-187-2026-12-18-wikidata-q111536196", { identity: "https://www.wikidata.org/wiki/Q111536196", release: "https://store.steampowered.com/app/1948280", wikidata: true, receipt: "examples/reviewed-mixed-batch-187-2026-12-18.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-189-2026-12-19-wikidata-q125506046", { identity: "https://www.wikidata.org/wiki/Q125506046", release: "https://store.steampowered.com/app/2637990", wikidata: true, receipt: "examples/reviewed-mixed-batch-189-2026-12-19.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-189-2026-12-19-wikidata-q130731830", { identity: "https://www.wikidata.org/wiki/Q130731830", release: "https://store.steampowered.com/app/2438260", wikidata: true, receipt: "examples/reviewed-mixed-batch-189-2026-12-19.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-190-2026-12-20-wikidata-q124357469", { identity: "https://www.wikidata.org/wiki/Q124357469", release: "https://store.steampowered.com/app/2379780", wikidata: true, receipt: "examples/reviewed-mixed-batch-190-2026-12-20.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-191-2026-12-20-wikidata-q19866959", { identity: "https://www.wikidata.org/wiki/Q19866959", release: "https://store.steampowered.com/app/293740", wikidata: true, receipt: "examples/reviewed-mixed-batch-191-2026-12-20.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-192-2026-12-20-wikidata-q108433275", { identity: "https://www.wikidata.org/wiki/Q108433275", release: "https://store.steampowered.com/app/1118240", wikidata: true, receipt: "examples/reviewed-mixed-batch-192-2026-12-20.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-194-2026-12-21-wikidata-q142316257", { identity: "https://www.wikidata.org/wiki/Q142316257", release: "https://store.steampowered.com/app/2021960", wikidata: true, receipt: "examples/reviewed-mixed-batch-194-2026-12-21.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-194-2026-12-21-wikidata-q133425215", { identity: "https://www.wikidata.org/wiki/Q133425215", release: "https://store.steampowered.com/app/2321960", wikidata: true, receipt: "examples/reviewed-mixed-batch-194-2026-12-21.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-195-2026-12-22-wikidata-q3539503", { identity: "https://www.wikidata.org/wiki/Q3539503", release: "https://store.steampowered.com/app/209950", wikidata: true, receipt: "examples/reviewed-mixed-batch-195-2026-12-22.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-196-2026-12-23-wikidata-q116153620", { identity: "https://www.wikidata.org/wiki/Q116153620", release: "https://store.steampowered.com/app/1404850", wikidata: true, receipt: "examples/reviewed-mixed-batch-196-2026-12-23.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-198-2026-12-23-wikidata-q16539492", { identity: "https://www.wikidata.org/wiki/Q16539492", release: "https://store.steampowered.com/app/245470", wikidata: true, receipt: "examples/reviewed-mixed-batch-198-2026-12-23.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-198-2026-12-23-wikidata-q60616813", { identity: "https://www.wikidata.org/wiki/Q60616813", release: "https://store.steampowered.com/app/427470", wikidata: true, receipt: "examples/reviewed-mixed-batch-198-2026-12-23.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-200-2026-12-23-wikidata-q214142", { identity: "https://www.wikidata.org/wiki/Q214142", release: "https://store.steampowered.com/app/599390", wikidata: true, receipt: "examples/reviewed-mixed-batch-200-2026-12-23.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-200-2026-12-23-wikidata-q89181739", { identity: "https://www.wikidata.org/wiki/Q89181739", release: "https://store.steampowered.com/app/404410", wikidata: true, receipt: "examples/reviewed-mixed-batch-200-2026-12-23.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-201-2026-12-24-wikidata-q5766", { identity: "https://www.wikidata.org/wiki/Q5766", release: "https://store.steampowered.com/app/70300", wikidata: true, receipt: "examples/reviewed-mixed-batch-201-2026-12-24.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-203-2026-12-24-wikidata-q28232693", { identity: "https://www.wikidata.org/wiki/Q28232693", release: "https://store.steampowered.com/app/457140", wikidata: true, receipt: "examples/reviewed-mixed-batch-203-2026-12-24.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-203-2026-12-24-wikidata-q3208174", { identity: "https://www.wikidata.org/wiki/Q3208174", release: "https://store.steampowered.com/app/219740", wikidata: true, receipt: "examples/reviewed-mixed-batch-203-2026-12-24.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-204-2026-12-26-wikidata-q16267847", { identity: "https://www.wikidata.org/wiki/Q16267847", release: "https://store.steampowered.com/app/243970", wikidata: true, receipt: "examples/reviewed-mixed-batch-204-2026-12-26.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-206-2026-12-26-wikidata-q810662", { identity: "https://www.wikidata.org/wiki/Q810662", release: "https://store.steampowered.com/app/107100", wikidata: true, receipt: "examples/reviewed-mixed-batch-206-2026-12-26.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-206-2026-12-26-wikidata-q13417084", { identity: "https://www.wikidata.org/wiki/Q13417084", release: "https://store.steampowered.com/app/237930", wikidata: true, receipt: "examples/reviewed-mixed-batch-206-2026-12-26.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-207-2026-12-26-wikidata-q23947160", { identity: "https://www.wikidata.org/wiki/Q23947160", release: "https://store.steampowered.com/app/462770", wikidata: true, receipt: "examples/reviewed-mixed-batch-207-2026-12-26.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-208-2026-12-27-wikidata-q2377", { identity: "https://www.wikidata.org/wiki/Q2377", release: "https://store.steampowered.com/app/3900", wikidata: true, receipt: "examples/reviewed-mixed-batch-208-2026-12-27.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-209-2026-12-27-wikidata-q122383997", { identity: "https://www.wikidata.org/wiki/Q122383997", release: "https://store.steampowered.com/app/736820", wikidata: true, receipt: "examples/reviewed-mixed-batch-209-2026-12-27.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-210-2026-12-27-wikidata-q258530", { identity: "https://www.wikidata.org/wiki/Q258530", release: "https://store.steampowered.com/app/25830", wikidata: true, receipt: "examples/reviewed-mixed-batch-210-2026-12-27.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-212-2026-12-28-wikidata-q2374", { identity: "https://www.wikidata.org/wiki/Q2374", release: "https://store.steampowered.com/app/3910", wikidata: true, receipt: "examples/reviewed-mixed-batch-212-2026-12-28.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-212-2026-12-28-wikidata-q279744", { identity: "https://www.wikidata.org/wiki/Q279744", release: "https://store.steampowered.com/app/70", wikidata: true, receipt: "examples/reviewed-mixed-batch-212-2026-12-28.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-213-2026-12-28-wikidata-q63463133", { identity: "https://www.wikidata.org/wiki/Q63463133", release: "https://store.steampowered.com/app/813780", wikidata: true, receipt: "examples/reviewed-mixed-batch-213-2026-12-28.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-214-2026-12-28-wikidata-q63464105", { identity: "https://www.wikidata.org/wiki/Q63464105", release: "https://store.steampowered.com/app/933110", wikidata: true, receipt: "examples/reviewed-mixed-batch-214-2026-12-28.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-216-2026-12-28-wikidata-q55154676", { identity: "https://www.wikidata.org/wiki/Q55154676", release: "https://store.steampowered.com/app/1466860", wikidata: true, receipt: "examples/reviewed-mixed-batch-216-2026-12-28.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-216-2026-12-28-wikidata-q114858023", { identity: "https://www.wikidata.org/wiki/Q114858023", release: "https://store.steampowered.com/app/1934680", wikidata: true, receipt: "examples/reviewed-mixed-batch-216-2026-12-28.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-218-2026-12-29-wikidata-q16267631", { identity: "https://www.wikidata.org/wiki/Q16267631", release: "https://store.steampowered.com/app/250900", wikidata: true, receipt: "examples/reviewed-mixed-batch-218-2026-12-29.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-218-2026-12-29-wikidata-q23759338", { identity: "https://www.wikidata.org/wiki/Q23759338", release: "https://store.steampowered.com/app/311690", wikidata: true, receipt: "examples/reviewed-mixed-batch-218-2026-12-29.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-220-2026-12-29-github-cleverraven.cataclysm-dda", { identity: "https://github.com/CleverRaven/Cataclysm-DDA", release: "https://store.steampowered.com/app/2330750", wikidata: false, receipt: "examples/reviewed-mixed-batch-220-2026-12-29.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-220-2026-12-29-github-vittorioromeo.ssvopenhexagon", { identity: "https://github.com/vittorioromeo/SSVOpenHexagon", release: "https://store.steampowered.com/app/1358090", wikidata: false, receipt: "examples/reviewed-mixed-batch-220-2026-12-29.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-223-2026-12-30-wikidata-q104522019", { identity: "https://www.wikidata.org/wiki/Q104522019", release: "https://store.steampowered.com/app/1206060", wikidata: true, receipt: "examples/reviewed-mixed-batch-223-2026-12-30.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-223-2026-12-30-wikidata-q104529092", { identity: "https://www.wikidata.org/wiki/Q104529092", release: "https://store.steampowered.com/app/1337010", wikidata: true, receipt: "examples/reviewed-mixed-batch-223-2026-12-30.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-221-2026-12-29-wikidata-q116734042", { identity: "https://www.wikidata.org/wiki/Q116734042", release: "https://store.steampowered.com/app/1966420", wikidata: true, receipt: "examples/reviewed-mixed-batch-221-2026-12-29.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-133-2026-12-06-wikidata-q54958457", { identity: "https://www.wikidata.org/wiki/Q54958457", release: "https://store.steampowered.com/app/717640", wikidata: true, receipt: "examples/reviewed-mixed-batch-133-2026-12-06.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-133-2026-12-06-wikidata-q60743421", { identity: "https://www.wikidata.org/wiki/Q60743421", release: "https://store.steampowered.com/app/897820", wikidata: true, receipt: "examples/reviewed-mixed-batch-133-2026-12-06.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-131-2026-12-06-wikidata-q15984890", { identity: "https://www.wikidata.org/wiki/Q15984890", release: "https://store.steampowered.com/app/265930", wikidata: true, receipt: "examples/reviewed-mixed-batch-131-2026-12-06.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-131-2026-12-06-wikidata-q28045408", { identity: "https://www.wikidata.org/wiki/Q28045408", release: "https://store.steampowered.com/app/474750", wikidata: true, receipt: "examples/reviewed-mixed-batch-131-2026-12-06.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-129-2026-12-05-wikidata-q119711007", { identity: "https://www.wikidata.org/wiki/Q119711007", release: "https://store.steampowered.com/app/1674920", wikidata: true, receipt: "examples/reviewed-mixed-batch-129-2026-12-05.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-129-2026-12-05-wikidata-q48988603", { identity: "https://www.wikidata.org/wiki/Q48988603", release: "https://store.steampowered.com/app/698670", wikidata: true, receipt: "examples/reviewed-mixed-batch-129-2026-12-05.json" }],
    ["reviewed-mixed-multi-store-identity-alias-enrichment-125-2026-12-05-wikidata-q97212081", { identity: "https://www.wikidata.org/wiki/Q97212081", release: "https://store.steampowered.com/app/1556870", wikidata: true, receipt: "examples/reviewed-alias-enrichment-2026-12-05.json", priorReceipt: "examples/reviewed-mixed-batch-125-2026-12-04.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-127-2026-12-05-wikidata-q114107494", { identity: "https://www.wikidata.org/wiki/Q114107494", release: "https://store.steampowered.com/app/1269640", wikidata: true, receipt: "examples/reviewed-mixed-batch-127-2026-12-05.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-127-2026-12-05-wikidata-q124062972", { identity: "https://www.wikidata.org/wiki/Q124062972", release: "https://store.steampowered.com/app/289090", wikidata: true, receipt: "examples/reviewed-mixed-batch-127-2026-12-05.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-125-2026-12-04-wikidata-q18758128", { identity: "https://www.wikidata.org/wiki/Q18758128", release: "https://store.steampowered.com/app/250520", wikidata: true, receipt: "examples/reviewed-mixed-batch-125-2026-12-04.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-125-2026-12-04-wikidata-q106967668", { identity: "https://www.wikidata.org/wiki/Q106967668", release: "https://store.steampowered.com/app/1029780", wikidata: true, receipt: "examples/reviewed-mixed-batch-125-2026-12-04.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-125-2026-12-04-wikidata-q97212081", { identity: "https://www.wikidata.org/wiki/Q97212081", release: "https://store.steampowered.com/app/1556870", wikidata: true, receipt: "examples/reviewed-mixed-batch-125-2026-12-04.json" }],
    ["reviewed-mixed-multi-store-identity-enrichment-121-2026-12-04-wikidata-q16273544", { identity: "https://www.wikidata.org/wiki/Q16273544", release: "https://store.steampowered.com/app/331470", wikidata: true, receipt: "examples/reviewed-store-enrichment-2026-12-04.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-122-2026-12-04-wikidata-q131438861", { identity: "https://www.wikidata.org/wiki/Q131438861", release: "https://store.steampowered.com/app/2057760", wikidata: true, receipt: "examples/reviewed-mixed-batch-122-2026-12-04.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-121-2026-12-04-wikidata-q21775720", { identity: "https://www.wikidata.org/wiki/Q21775720", release: "https://store.steampowered.com/app/417860", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-04.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-121-2026-12-04-wikidata-q16273544", { identity: "https://www.wikidata.org/wiki/Q16273544", release: "https://store.steampowered.com/app/331470", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-04.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-119-2026-12-03-wikidata-q107718792", { identity: "https://www.wikidata.org/wiki/Q107718792", release: "https://store.steampowered.com/app/760650", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-03c.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-119-2026-12-03-wikidata-q106804267", { identity: "https://www.wikidata.org/wiki/Q106804267", release: "https://store.steampowered.com/app/946990", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-03c.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-119-2026-12-03-wikidata-q22019736", { identity: "https://www.wikidata.org/wiki/Q22019736", release: "https://store.steampowered.com/app/314810", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-03c.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-116-2026-12-03-wikidata-q135075635", { identity: "https://www.wikidata.org/wiki/Q135075635", release: "https://store.steampowered.com/app/3526710", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-03b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-115-2026-12-03-wikidata-q48812342", { identity: "https://www.wikidata.org/wiki/Q48812342", release: "https://store.steampowered.com/app/341710", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-03a.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-115-2026-12-03-wikidata-q122342725", { identity: "https://www.wikidata.org/wiki/Q122342725", release: "https://store.steampowered.com/app/963280", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-03a.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-115-2026-12-03-wikidata-q62989339", { identity: "https://www.wikidata.org/wiki/Q62989339", release: "https://store.steampowered.com/app/680980", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-03a.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-112-2026-12-02-wikidata-q142313189", { identity: "https://www.wikidata.org/wiki/Q142313189", release: "https://store.steampowered.com/app/3659410", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-02c.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-112-2026-12-02-wikidata-q124485776", { identity: "https://www.wikidata.org/wiki/Q124485776", release: "https://store.steampowered.com/app/2745800", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-02c.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-110-2026-12-02-wikidata-q5519847", { identity: "https://www.wikidata.org/wiki/Q5519847", release: "https://store.steampowered.com/app/1847240", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-02b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-110-2026-12-02-wikidata-q901362", { identity: "https://www.wikidata.org/wiki/Q901362", release: "https://store.steampowered.com/app/22100", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-02b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-110-2026-12-02-wikidata-q112618504", { identity: "https://www.wikidata.org/wiki/Q112618504", release: "https://store.steampowered.com/app/2021880", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-02b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-107-2026-12-02-wikidata-q23795638", { identity: "https://www.wikidata.org/wiki/Q23795638", release: "https://store.steampowered.com/app/257170", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-02a.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-107-2026-12-02-wikidata-q86497383", { identity: "https://www.wikidata.org/wiki/Q86497383", release: "https://store.steampowered.com/app/1593030", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-02a.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-107-2026-12-02-wikidata-q109647700", { identity: "https://www.wikidata.org/wiki/Q109647700", release: "https://store.steampowered.com/app/860890", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-02a.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-104-2026-12-01-wikidata-q68348539", { identity: "https://www.wikidata.org/wiki/Q68348539", release: "https://store.steampowered.com/app/929010", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-01c.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-104-2026-12-01-wikidata-q106960062", { identity: "https://www.wikidata.org/wiki/Q106960062", release: "https://store.steampowered.com/app/917720", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-01c.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-104-2026-12-01-wikidata-q106561137", { identity: "https://www.wikidata.org/wiki/Q106561137", release: "https://store.steampowered.com/app/917150", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-01c.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-101-2026-12-01-wikidata-q29900399", { identity: "https://www.wikidata.org/wiki/Q29900399", release: "https://store.steampowered.com/app/365360", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-01b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-101-2026-12-01-wikidata-q108858817", { identity: "https://www.wikidata.org/wiki/Q108858817", release: "https://store.steampowered.com/app/1649080", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-01b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-101-2026-12-01-wikidata-q61046582", { identity: "https://www.wikidata.org/wiki/Q61046582", release: "https://store.steampowered.com/app/666140", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-01b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-101-2026-12-01-wikidata-q112432074", { identity: "https://www.wikidata.org/wiki/Q112432074", release: "https://store.steampowered.com/app/1205520", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-01b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-101-2026-12-01-wikidata-q110668476", { identity: "https://www.wikidata.org/wiki/Q110668476", release: "https://store.steampowered.com/app/619150", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-01b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-101-2026-12-01-wikidata-q39053451", { identity: "https://www.wikidata.org/wiki/Q39053451", release: "https://store.steampowered.com/app/310060", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-01b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-95-2026-12-01-wikidata-q135072546", { identity: "https://www.wikidata.org/wiki/Q135072546", release: "https://store.steampowered.com/app/3416070", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-01a.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-95-2026-12-01-wikidata-q2385", { identity: "https://www.wikidata.org/wiki/Q2385", release: "https://store.steampowered.com/app/8930", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-01a.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-95-2026-12-01-wikidata-q15408545", { identity: "https://www.wikidata.org/wiki/Q15408545", release: "https://store.steampowered.com/app/379430", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-01a.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-95-2026-12-01-wikidata-q52432849", { identity: "https://www.wikidata.org/wiki/Q52432849", release: "https://store.steampowered.com/app/916440", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-01a.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-95-2026-12-01-wikidata-q111962863", { identity: "https://www.wikidata.org/wiki/Q111962863", release: "https://store.steampowered.com/app/1336490", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-12-01a.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-90-2026-11-30-wikidata-q105629159", { identity: "https://www.wikidata.org/wiki/Q105629159", release: "https://store.steampowered.com/app/214730", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-30a.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-90-2026-11-30-wikidata-q22682109", { identity: "https://www.wikidata.org/wiki/Q22682109", release: "https://store.steampowered.com/app/296970", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-30a.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-90-2026-11-30-wikidata-q111745409", { identity: "https://www.wikidata.org/wiki/Q111745409", release: "https://store.steampowered.com/app/1244800", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-30a.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-87-2026-11-29-wikidata-q131398341", { identity: "https://www.wikidata.org/wiki/Q131398341", release: "https://store.steampowered.com/app/3265070", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-29c.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-87-2026-11-29-wikidata-q48835431", { identity: "https://www.wikidata.org/wiki/Q48835431", release: "https://store.steampowered.com/app/601840", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-29c.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-87-2026-11-29-wikidata-q60990877", { identity: "https://www.wikidata.org/wiki/Q60990877", release: "https://store.steampowered.com/app/736190", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-29c.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-84-2026-11-29-wikidata-q122752631", { identity: "https://www.wikidata.org/wiki/Q122752631", release: "https://store.steampowered.com/app/1268590", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-29b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-84-2026-11-29-wikidata-q118136551", { identity: "https://www.wikidata.org/wiki/Q118136551", release: "https://store.steampowered.com/app/1669000", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-29b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-84-2026-11-29-wikidata-q108857889", { identity: "https://www.wikidata.org/wiki/Q108857889", release: "https://store.steampowered.com/app/1287530", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-29b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-84-2026-11-29-wikidata-q86726045", { identity: "https://www.wikidata.org/wiki/Q86726045", release: "https://store.steampowered.com/app/489520", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-29b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-84-2026-11-29-wikidata-q99710515", { identity: "https://www.wikidata.org/wiki/Q99710515", release: "https://store.steampowered.com/app/1129580", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-29b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-84-2026-11-29-wikidata-q106804284", { identity: "https://www.wikidata.org/wiki/Q106804284", release: "https://store.steampowered.com/app/895620", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-29b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-78-2026-11-29-wikidata-q107960542", { identity: "https://www.wikidata.org/wiki/Q107960542", release: "https://store.steampowered.com/app/1158160", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-29.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-78-2026-11-29-wikidata-q15093798", { identity: "https://www.wikidata.org/wiki/Q15093798", release: "https://store.steampowered.com/app/221680", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-29.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-78-2026-11-29-wikidata-q718448", { identity: "https://www.wikidata.org/wiki/Q718448", release: "https://store.steampowered.com/app/22320", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-29.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-78-2026-11-29-wikidata-q13077230", { identity: "https://www.wikidata.org/wiki/Q13077230", release: "https://store.steampowered.com/app/239820", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-29.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-74-2026-11-28-wikidata-q2625075", { identity: "https://www.wikidata.org/wiki/Q2625075", release: "https://store.steampowered.com/app/236850", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-28c.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-74-2026-11-28-wikidata-q1366277", { identity: "https://www.wikidata.org/wiki/Q1366277", release: "https://store.steampowered.com/app/42960", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-28c.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-74-2026-11-28-wikidata-q106928099", { identity: "https://www.wikidata.org/wiki/Q106928099", release: "https://store.steampowered.com/app/529340", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-28c.json" }],
    ["reviewed-mixed-multi-store-identity-alias-enrichment-127-2026-12-05-wikidata-q110740273", { identity: "https://www.wikidata.org/wiki/Q110740273", release: "https://corp.101xp.com/news/mobile-version", wikidata: true, receipt: "examples/reviewed-alias-enrichment-127-cyrillic-2026-12-05.json", priorReceipt: "examples/reviewed-mixed-batch-2026-11-28c.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-74-2026-11-28-wikidata-q110740273", { identity: "https://www.wikidata.org/wiki/Q110740273", release: "https://corp.101xp.com/news/mobile-version", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-28c.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-70-2026-11-28-wikidata-q18361009", { identity: "https://www.wikidata.org/wiki/Q18361009", release: "https://store.steampowered.com/app/261550", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-28b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-70-2026-11-28-wikidata-q71701894", { identity: "https://www.wikidata.org/wiki/Q71701894", release: "https://store.steampowered.com/app/1158310", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-28b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-70-2026-11-28-wikidata-q20829312", { identity: "https://www.wikidata.org/wiki/Q20829312", release: "https://store.steampowered.com/app/281990", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-28b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-70-2026-11-28-wikidata-q88802315", { identity: "https://www.wikidata.org/wiki/Q88802315", release: "https://store.steampowered.com/app/606230", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-28b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-66-2026-11-28-wikidata-q93395906", { identity: "https://www.wikidata.org/wiki/Q93395906", release: "https://store.steampowered.com/app/1267910", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-28.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-66-2026-11-28-wikidata-q31605829", { identity: "https://www.wikidata.org/wiki/Q31605829", release: "https://store.steampowered.com/app/610080", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-28.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-66-2026-11-28-wikidata-q110726215", { identity: "https://www.wikidata.org/wiki/Q110726215", release: "https://store.steampowered.com/app/1794680", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-28.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-66-2026-11-28-wikidata-q56278431", { identity: "https://www.wikidata.org/wiki/Q56278431", release: "https://store.steampowered.com/app/599140", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-28.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-62-2026-11-27-wikidata-q127164835", { identity: "https://www.wikidata.org/wiki/Q127164835", release: "https://store.steampowered.com/app/632470", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-27b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-62-2026-11-27-wikidata-q106483475", { identity: "https://www.wikidata.org/wiki/Q106483475", release: "https://store.steampowered.com/app/1207650", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-27b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-62-2026-11-27-wikidata-q113622732", { identity: "https://www.wikidata.org/wiki/Q113622732", release: "https://store.steampowered.com/app/1148760", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-27b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-62-2026-11-27-wikidata-q56808989", { identity: "https://www.wikidata.org/wiki/Q56808989", release: "https://store.steampowered.com/app/600990", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-27b.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-58-2026-11-27-wikidata-q119802718", { identity: "https://www.wikidata.org/wiki/Q119802718", release: "https://gedig.itch.io/peglin", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-27.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-58-2026-11-27-wikidata-q62061666", { identity: "https://www.wikidata.org/wiki/Q62061666", release: "https://hempuli.itch.io/baba", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-27.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-58-2026-11-27-wikidata-q66311564", { identity: "https://www.wikidata.org/wiki/Q66311564", release: "https://terrycavanagh.itch.io/dicey-dungeons", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-27.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-58-2026-11-27-wikidata-q104762097", { identity: "https://www.wikidata.org/wiki/Q104762097", release: "https://fizzd.itch.io/a-dance-of-fire-and-ice", wikidata: true, receipt: "examples/reviewed-mixed-batch-2026-11-27.json" }],
    ["reviewed-mixed-multi-store-identity-candidate-54-2026-11-26-github-yairm210.unciv", { identity: "https://github.com/yairm210/Unciv", release: "https://yairm210.itch.io/unciv", wikidata: false }],
    ["reviewed-mixed-multi-store-identity-candidate-54-2026-11-26-wikidata-q110878640", { identity: "https://www.wikidata.org/wiki/Q110878640", release: "https://playdigious.com/games/sparklite", wikidata: true }],
    ["reviewed-mixed-multi-store-identity-candidate-54-2026-11-26-wikidata-q57206016", { identity: "https://www.wikidata.org/wiki/Q57206016", release: "https://mindustrygame.github.io/", wikidata: true }],
  ]).get(game.sourceId);
  const fromWikidata = game.sourceId === "wikidata-cc0" || Boolean(steamBatchReceipt);
  const genreOrigin = mixedReceipt ? "no reviewed genre source" : fromWikidata ? "Wikidata genre statements" : "publisher-authored tags";
  details.append(element("p", `Recorded genres (${genreOrigin}): ${game.themes?.length ? game.themes.join(", ") : "unknown"}.`));
  details.append(element("p", `Recorded platforms (positive observations, not an exhaustive support list): ${game.platforms?.length ? game.platforms.join(", ") : "unknown"}.`));
  details.append(element("p", `Catalog mechanics: ${game.mechanics?.length ? game.mechanics.join(", ") : "unknown"}. Co-op: ${game.coop === null ? "unknown" : game.coop ? "recorded yes" : "recorded no"}.`));
  // The independent, partial Gameplay Facts inventory can contain positive
  // observations even when the ranking catalog records no mechanics. Make
  // that distinction inspectable without upgrading those facts into taste fit.
  const entry = $("observation-explorer-entry");
  if (inlineGameplayFacts && entry) {
    const reviewed = inlineGameplayFacts.get(game.id);
    details.append(element("p", reviewed?.size
      ? `Separately reviewed gameplay facts (${reviewed.size} selected, partial): ${[...reviewed.values()].join(", ")}. Not a complete mechanic list; not used for ranking.`
      : "No separately reviewed gameplay facts for this game. Unrecorded features remain unknown."));
    const inspect = element("a", `Inspect gameplay fact sources for ${game.name} (new tab)`, "basket-fact-link");
    // Resolve this exact favorite, not every title sharing part of its display name.
    inspect.href = pinnedFactsSearchLink(game.id, entry);
    inspect.target = "_blank";
    inspect.rel = "noopener noreferrer";
    details.append(inspect);
  }
  const wikidataQid = fromWikidata
    ? game.externalIds.find(item => item.provider === "wikidata")?.id : null;
  const validQid = typeof wikidataQid === "string" && /^Q[1-9][0-9]*$/.test(wikidataQid);
  const addSource = (label, href) => {
    const source = element("a", label);
    source.href = href;
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    if (details.lastElementChild?.tagName === "A") details.append(" ");
    details.append(source);
  };
  if (validQid) addSource("Inspect Wikidata item", `https://www.wikidata.org/wiki/${wikidataQid}`);
  if (mixedReceipt) {
    addSource(mixedReceipt.identityLabel ?? (mixedReceipt.wikidata ? "Inspect Wikidata item" : "Inspect developer project"), mixedReceipt.identity);
    if (mixedReceipt.release !== mixedReceipt.identity) addSource("Inspect release evidence", mixedReceipt.release);
    addSource("Inspect reviewed mixed-store receipts", catalogReceiptBase() + (mixedReceipt.receipt ?? "examples/reviewed-mixed-batch-2026-11-26.json"));
    if (mixedReceipt.priorReceipt) addSource("Inspect original storefront receipt", catalogReceiptBase() + mixedReceipt.priorReceipt);
  } else if (steamBatchReceipt) addSource("Inspect reviewed Steam batch receipts", catalogReceiptBase() + steamBatchReceipt);
  else if (!validQid) addSource("Inspect publisher/storefront receipts", catalogReceiptBase() +
    (drevenReceipts.get(game.sourceId) ?? "docs/STOREFRONTS.md"));
  return details;
}
// Choose which favorite to compare with a recommendation rather than
// arbitrarily comparing only the first basket seed. This only navigates to
// source-backed observations; partial facts never enter ranking or filters.
function pinnedFactsLink(firstId, secondId, entry, tag = "") {
  const evidenceState = {
    version: entry.dataset.observationVersion,
    catalog: entry.dataset.observationCatalog,
    evidence: entry.dataset.observationEvidence,
    pair: tag ? [] : [firstId, secondId], query: tag ? firstId : "", tag
  };
  return "./observations.html#facts=" + encodeURIComponent(JSON.stringify(evidenceState));
}
// Deep-link to the independently versioned fact explorer's name search.
// A single favorite is not a fabricated pairwise overlap or a taste score.
function pinnedFactsSearchLink(query, entry) {
  const evidenceState = {
    version: entry.dataset.observationVersion,
    catalog: entry.dataset.observationCatalog,
    evidence: entry.dataset.observationEvidence,
    pair: [], query, tag: ""
  };
  return "./observations.html#facts=" + encodeURIComponent(JSON.stringify(evidenceState));
}
function recommendationFactComparison(game) {
  const entry = $("observation-explorer-entry");
  if (syntheticCatalog || !entry ||
      entry.dataset.observationCatalog !== CATALOG_VERSION) return null;
  const favorites = state.seeds.filter(seed => seed.id !== game.id && BY_ID.has(seed.id));
  if (!favorites.length) return null;
  // This independently reviewed positive inventory is not the recommendation
  // coverage percentage or a ranking input; never treat unreviewed as zero fit.
  const reviewed = inlineGameplayFacts?.get(game.id);
  const inventory = reviewed?.size
    ? `${reviewed.size} selected positive gameplay facts (partial)`
    : "gameplay facts unreviewed (unknown, not absent)";
  const chooser = element("details", undefined, "fact-compare-menu");
  chooser.append(element("summary", `Compare recorded facts with your favorites · ${inventory}`));
  chooser.append(element("p", "Selected observations are partial; unrecorded is unknown, not a mismatch. These facts do not change ranking.", "hint"));
  // Pairwise links and this exact-game inventory lookup have different meanings.
  const direct = element("a", `Inspect gameplay fact sources for ${game.name} (new tab)`, "basket-fact-link");
  direct.href = pinnedFactsSearchLink(game.id, entry);
  direct.target = "_blank";
  direct.rel = "noopener noreferrer";
  chooser.append(direct);
  const list = element("ul");
  for (const favorite of favorites) {
    const link = element("a", `With ${BY_ID.get(favorite.id).name} (new tab)`, "fact-compare-link");
    link.href = pinnedFactsLink(favorite.id, game.id, entry);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const row = element("li");
    row.append(link);
    list.append(row);
  }
  chooser.append(list);
  return chooser;
}
// Offer all unordered basket pairs (at most 10), preserving selection order.
// This is an evidence explorer, not a source of ranking weights or inferred fit.
function renderFavoriteFactComparisons() {
  const container = $("basket-fact-comparisons");
  container.replaceChildren();
  const entry = $("observation-explorer-entry");
  if (syntheticCatalog || !entry ||
      entry.dataset.observationCatalog !== CATALOG_VERSION || state.seeds.length < 2) {
    container.hidden = true;
    return;
  }
  const disclosure = element("details");
  disclosure.append(element("summary", "Compare recorded facts between favorites"));
  disclosure.append(element("p", "Observations are partial; unrecorded means unknown, not a mismatch. These comparisons do not change ranking.", "hint"));
  const list = element("ul");
  for (let i = 0; i < state.seeds.length; i++) {
    for (let j = i + 1; j < state.seeds.length; j++) {
      const first = BY_ID.get(state.seeds[i].id);
      const second = BY_ID.get(state.seeds[j].id);
      if (!first || !second) continue;
      const link = element("a", `${first.name} ↔ ${second.name} (new tab)`, "basket-fact-link");
      link.href = pinnedFactsLink(first.id, second.id, entry);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      const row = element("li");
      row.append(link);
      list.append(row);
    }
  }
  disclosure.append(list);
  container.append(disclosure);
  container.hidden = list.children.length === 0;
}
function showCatalogIdentity() {
  const stores = ["steam", "googleplay", "itch"]
    .filter(store => CATALOG.some(game => game.storeLinks?.some(link => link.store === store)));
  const storeLabels = stores.map(store => storeNames[store]);
  const all = element("option", "All games"); all.value = "all";
  const options = stores.map(store => {
    const count = CATALOG.filter(game => game.storeLinks?.some(link => link.store === store)).length;
    const option = element("option", `${storeNames[store]} (${count})`);
    option.value = store; return option;
  });
  $("store-filter").replaceChildren(all, ...options);
  $("store-filter-wrap").hidden = stores.length === 0;
  // Present actionable storefronts, not catalog-data provenance, in the hero.
  document.querySelector(".badge").textContent = syntheticCatalog ? "Preview 0.3 · fictional games" :
    "Real games" + (storeLabels.length ? " · " + storeLabels.join(" · ") : "");
  document.querySelector(".intro > p").replaceChildren(
    "Explore ", element("strong", `${CATALOG.length} ${syntheticCatalog ? "invented profiles" : "real games"}`),
    syntheticCatalog ? " in this demo." : " · limited genre evidence; usefulness unmeasured."
  );
  $("search").placeholder = `Search ${CATALOG.length} ${syntheticCatalog ? "profiles" : "real games"} or aliases…`;
  document.querySelector('label[for="search"]').textContent = syntheticCatalog ? "Add a fictional game" : "Add a real game";
  const labels = { any: "Any platform", windows: "Windows", linux: "Linux", mac: "macOS", android: "Android", browser: "Browser (HTML5)" };
  $("platform").replaceChildren(...PLATFORMS.map(value => {
    const option = element("option", labels[value] ?? value);
    option.value = value;
    return option;
  }));
  $("dreven-browse").hidden = !hasDreven;
  if (hasDreven) $("dreven-browse").textContent = `Browse Dreven Games (${drevenCount})`;
  if ($("browse-options")) $("browse-options").hidden = !syntheticCatalog;
  $("catalog-browse").textContent = `Browse all ${CATALOG.length} ${syntheticCatalog ? "profiles" : "real games"}`;
  const versions = $("versions");
  const receipts = renderCatalogReceipts();
  document.querySelector(".foot").replaceChildren(
    element("strong", syntheticCatalog ? "Prototype, not a real catalog release." :
      hasDreven ? "Real multistore pilot · limited genre evidence." : "Real Wikidata CC0 pilot · limited genre evidence."),
    " No APIs, tracking, images, paid inference, or external assets. Missing metadata remains unknown. " +
      (syntheticCatalog ? "" : "Platform lists record positive evidence only; unlisted platforms are not verified unsupported. "),
    "Source attribution: " + DEMO_SNAPSHOT.sources.map(source => source.attribution).join("; ") + ".",
    ...(receipts ? [element("br"), receipts] : []),
    element("br"), versions
  );
  if (!syntheticCatalog) document.querySelector(".footer-note").textContent = hasDreven ?
    "Only Wikidata CC0 genres and carefully normalized Dreven Games publisher tags affect fit (30% coverage). Storefront URLs and owner association never affect ranking. Mechanics and co-op remain unknown; platform constraints stay strict." :
    "Only Wikidata CC0 genres affect fit (30% coverage). Mechanics and co-op remain unknown; platform constraints stay strict.";
  document.querySelector("#bridge-lab .eyebrow").textContent = syntheticCatalog
    ? "Synthetic research · separate route experiment" : "Catalog evidence · separate route experiment";
}
// Narrow screens show a single selection count/action above results. Move the
// existing editor (not a cloned basket) below the results so reading and Tab
// order agree. Desktop retains its two-column editor; layout is not share state.
function prepareMobileFavoritesEntry() {
  const editor = document.querySelector('aside[aria-labelledby="basket-title"]');
  const results = $("recommendations");
  editor.id = "basket-editor";
  const edit = element("button", undefined);
  edit.id = "mobile-favorites";
  edit.type = "button";
  edit.hidden = true;
  editor.before(edit);
  const back = element("button", "Back to recommendations");
  back.id = "basket-editor-return";
  back.type = "button";
  back.hidden = true;
  editor.append(back);
  const navigate = target => {
    target.scrollIntoView();
    target.focus({preventScroll:true});
  };
  edit.addEventListener("click", () => navigate(state.seeds.length ? $("basket-title") : $("search")));
  back.addEventListener("click", () => navigate(results));
  const narrow = window.matchMedia("(max-width: 800px)");
  const sync = () => {
    const focused = document.activeElement;
    const inEditor = editor.contains(focused);
    if (narrow.matches) {
      if (editor.previousElementSibling !== results) results.after(editor);
    } else if (editor.previousElementSibling !== edit) {
      edit.after(editor);
    }
    edit.hidden = back.hidden = !narrow.matches;
    // Reparenting can blur a focused control. Preserve it across a breakpoint,
    // except a mobile-only control that has just become hidden.
    if (!narrow.matches && focused === edit) $("basket-title").focus({preventScroll:true});
    else if (!narrow.matches && focused === back) results.focus({preventScroll:true});
    else if (inEditor && document.activeElement !== focused) focused.focus({preventScroll:true});
  };
  narrow.addEventListener("change", sync);
  sync();
}
// Real quick-path layout: secondary evidence and guidance remain in tools.
function prepareRealQuickPath() {
  document.querySelector(".wrap").classList.add("real-quick-path");
  const tools = $("player-tools");
  tools.querySelector(".section").before(
    document.querySelector('aside[aria-labelledby="basket-title"] > p.hint'),
    document.querySelector(".results-head p.hint"),
    $("basket-fact-comparisons")
  );
  // Keep search, sample and browse in the primary path. Secondary actions
  // remain native controls in the existing tools section, not hidden links.
  const secondary = element("div", undefined, "actions");
  secondary.id = "secondary-player-actions";
  secondary.append($("intro-empty"));
  $("tools-title").after(secondary);
  tools.parentElement.after($("quick-nav"));
  // Bridge and the optional production library mount later in this same
  // synchronous module. Move their existing buttons before the next paint.
  queueMicrotask(() => {
    for (const id of ["intro-bridge", "intro-library"]) {
      const action = $(id);
      if (action) secondary.append(action);
    }
  });
  $("results-title").textContent = "Recommendations";
  const filters = element("button", undefined);
  filters.id = "active-ranking-filters";
  filters.type = "button";
  filters.hidden = true;
  filters.addEventListener("click", () => $("jump-tools").click());
  $("status").before(filters);
  prepareMobileFavoritesEntry();
  const guide = element("p", "Ranked profiles have comparable recorded features and meet required filters. Uncertain profiles lack sufficient evidence. Excluded profiles include your favorites, hidden results and known filter failures. Zero demonstrated fit is exploratory, not a positive match; partial genre overlap is not a demonstrated whole-basket match. Missing recorded overlap does not prove unrelated gameplay.");
  guide.id = "result-count-guide";
  $("partition-list").before(guide);
}
function conciseRealResultStatus(shown, result, zeroFit, partialIntersection) {
  return `${shown} of ${result.ranked.length} ranked shown · ${result.uncertain.length} uncertain · ${result.excluded.length} excluded.` +
    (zeroFit ? ` ${zeroFit} shown with zero demonstrated basket fit (exploratory).` : "") +
    (partialIntersection ? ` ${partialIntersection} lack recorded genre overlap with at least one favorite.` : "");
}
function renderRealFilterSummary() {
  const labels = [];
  if (state.mode !== "intersection") labels.push($("mode").selectedOptions[0].textContent);
  if (state.platform !== "any") labels.push($("platform").selectedOptions[0].textContent + " required");
  if (state.coopOnly) labels.push("Co-op required");
  const filters = $("active-ranking-filters");
  filters.hidden = labels.length === 0;
  filters.textContent = labels.length ? "Edit ranking: " + labels.join(" · ") : "";
}
let state;
let browseAll = false;
const PAGE_SIZE = 8;
let pageNo = 0;
let matchCount = 0;
let compactResults = !syntheticCatalog;
function announceBasketAction(action, name) {
  const count = state.seeds.length;
  const summary = `${count} of 5 ${count === 1 ? "game" : "games"} selected.`;
  $("basket-feedback").textContent = `${action}${name ? ` ${name}` : ""}. ${summary}`;
}
function clearShareFeedback() {
  $("share-box").hidden = true;
  $("share-link").value = "";
  $("share-status").textContent = "";
}
function readLocation() {
  let invalidLink = false;
  try { state = decodeState(location.hash); $("error").hidden = true; }
  catch (error) {
    // Do not silently substitute sample favorites for an incompatible link.
    state = { ...initialState(), seeds: [] };
    $("error-message").textContent = error.message + " This basket was not restored.";
    if (CATALOG_VERSION === "multi-store-identity-candidate-54-2026-11-26" && /unavailable catalog/i.test(error.message)) $("error-message").textContent += " Keep the original share link. To recover a historical 51-game basket, see the README local build instructions; do not rewrite its fragment.";
    if (CATALOG_VERSION === "multi-store-identity-candidate-58-2026-11-27" && /unavailable catalog/i.test(error.message)) $("error-message").textContent += " Keep the original share link. To recover a historical 54-game basket, see the README local build instructions; do not rewrite its fragment.";
    $("error").hidden = false;
    invalidLink = true;
  }
  $("search").value = "";
  $("store-filter").value = "all";
  browseAll = false; pageNo = 0; compactResults = !syntheticCatalog;
  clearShareFeedback();
  render(true);
  // A newly opened or navigated invalid link should announce the error and
  // leave keyboard users one Tab away from the explicit recovery action.
  if (invalidLink) $("error").focus();
  else announceBasketAction(location.hash.startsWith("#basket=") ? "Shared basket restored" : "Sample basket ready");
}
function commit(rebuildSeeds = false) {
  if (state.bridge && [state.bridge.startId, state.bridge.endId].some((id) => id && !state.seeds.some((seed) => seed.id === id))) state.bridge = null;
  state = validateState(state);
  $("error").hidden = true;
  clearShareFeedback();
  try { history.replaceState(null, "", encodeState(state)); }
  catch { /* Local file browsers may prohibit History API updates; sharing still works. */ }
  render(rebuildSeeds);
}
// Real favorites keep one native disclosure per row, with removal always available.
function compactFavorite(row, title) {
  const details = element("details", undefined, "seed-options");
  const summary = element("summary");
  const input = row.querySelector('input[type="range"]');
  const hint = element("span", undefined, "hint seed-edit-hint");
  const missing = Boolean(row.querySelector(".seed-evidence-warning"));
  const refresh = () => {
    hint.textContent = " · Edit" + (input.value === "1" ? "" : " · Weight " + input.value)
      + (missing ? " · Genre unknown" : "");
  };
  summary.append(title.querySelector(".seed-name"), hint);
  refresh();
  input.addEventListener("input", refresh);
  const remove = title.querySelector(".remove");
  remove.remove();
  details.append(summary, ...title.children, ...[...row.children].filter(child => child !== title));
  row.replaceChildren(details, remove);
  row.classList.add("seed-compact");
}
function drawSeeds() {
  $("seeds").replaceChildren();
  for (const [index, seed] of state.seeds.entries()) {
    const row = element("li", undefined, "seed");
    const title = element("div", undefined, "row");
    title.append(element("span", BY_ID.get(seed.id).name, "seed-name"));
    const remove = element("button", "Remove", "remove");
    remove.type = "button";
    remove.setAttribute("aria-label", `Remove ${BY_ID.get(seed.id).name}`);
    remove.addEventListener("click", () => {
      state.seeds = state.seeds.filter((s) => s.id !== seed.id);
      commit(true);
      $("search").focus();
      announceBasketAction("Removed", BY_ID.get(seed.id).name);
    });
    title.append(remove);
    const stores = renderStoreLinks(BY_ID.get(seed.id));
    if (stores) title.append(stores);
    const label = element("label", `Weight for ${BY_ID.get(seed.id).name}: `, "weight-label");
    const input = element("input");
    input.id = `weight-${seed.id.startsWith("demo:") ? seed.id.slice(5) : encodeURIComponent(seed.id)}`;
    input.type = "range"; input.min = "1"; input.max = "10"; input.step = "1"; input.value = String(seed.weight);
    label.htmlFor = input.id;
    const output = element("output", String(seed.weight));
    output.htmlFor = input.id;
    label.append(output);
    input.addEventListener("input", () => {
      state.seeds.find((s) => s.id === seed.id).weight = Number(input.value);
      output.value = input.value;
      commit(false);
    });
    row.append(title, label, input);
    // Closures use this rendered index; every move rebuilds the ordered list.
    // Only adjacent seed entries move. Weights, constraints and Bridge IDs stay.
    const orderActions = element("div", undefined, "actions seed-order-actions");
    for (const step of [-1, 1]) {
      const direction = step < 0 ? "up" : "down";
      const move = element("button", `Move ${direction}`);
      move.type = "button";
      move.setAttribute("aria-label", `Move ${BY_ID.get(seed.id).name} ${direction}`);
      move.disabled = index + step < 0 || index + step >= state.seeds.length;
      move.addEventListener("click", () => {
        [state.seeds[index], state.seeds[index + step]] = [state.seeds[index + step], state.seeds[index]];
        commit(true);
        // The old control is gone: focus the new same-direction button, or
        // the opposite enabled one if this favorite reached an edge.
        const buttons = $("seeds").children[index + step].querySelectorAll(".seed-order-actions button");
        const same = buttons[step < 0 ? 0 : 1];
        if (!syntheticCatalog) same.closest(".seed-options").open = true;
        (same.disabled ? buttons[step < 0 ? 1 : 0] : same).focus();
        announceBasketAction("Moved", `${BY_ID.get(seed.id).name} ${direction}`);
      });
      orderActions.append(move);
    }
    row.append(orderActions);
    // A source-sparse favorite must not look as if its weight supplies
    // genre evidence. This is a disclosure only; ranking stays unchanged.
    if (!syntheticCatalog && !BY_ID.get(seed.id).themes?.length) {
      row.append(element("p",
        "No recorded genres for this favorite. Its weight cannot create source-backed genre similarity; comparisons may abstain.",
        "hint seed-evidence-warning"));
    }
    const inspected = renderBasketEvidence(BY_ID.get(seed.id));
    if (inspected) row.append(inspected);
    if (!syntheticCatalog) compactFavorite(row, title);
    $("seeds").append(row);
  }
}
// A recommendation is also a discovery entry point: promote it to a weighted
// favorite without losing the current filters, browse context or share state.
function addFavorite(game, resultIndex = null) {
  if (state.seeds.length >= 5 || state.seeds.some(seed => seed.id === game.id)) return;
  state.seeds.push({ id: game.id, weight: 1 });
  state.excluded = state.excluded.filter(id => id !== game.id);
  if (resultIndex === null) {
    if ($("search").value) pageNo = 0;
    $("search").value = "";
    if ($("store-filter").value !== "all") browseAll = true;
  }
  commit(true);
  if (resultIndex === null) {
    $("search").focus();
  } else {
    // The clicked card has disappeared. Move focus to the next actionable
    // result, or the stable heading when the basket reaches its five-game cap.
    const next = [...$("results").querySelectorAll(".add-result:not(:disabled)")];
    (next[Math.min(resultIndex, next.length - 1)] ?? $("recommendations")).focus();
  }
  announceBasketAction("Added", game.name);
}
// Omitted title punctuation is a common search input (e.g. "Papers Please").
// Keep IDs and evidence tags exact-substring only; this is not fuzzy feature inference.
function titleNameMatches(value, query) {
  const text = value.normalize("NFC").toLowerCase();
  if (text.includes(query)) return true;
  const words = text => text.replace(/['\u2019]/g, "").replace(/[,:;.!?()[\]{}\-–—]/g, " ")
    .replace(/\s+/g, " ").trim();
  const foldedQuery = words(query);
  return foldedQuery.length >= 2 && words(text).includes(foldedQuery);
}
function drawSearch() {
  const entered = $("search").value.trim().normalize("NFC");
  const query = entered.toLowerCase();
  const store = $("store-filter").value;
  const chosen = new Set(state.seeds.map((seed) => seed.id));
  // Chosen games are excluded from Add results, but direct name/ID searches
  // must not falsely report that they are absent from the catalog. Tag/fact
  // matches alone do not establish game identity.
  const selectedNameMatches = query ? state.seeds.map(seed => BY_ID.get(seed.id)).filter(game =>
    game && ([game.name, ...game.aliases].some(value => titleNameMatches(value, query)) ||
      game.id.normalize("NFC").toLowerCase().includes(query))) : [];
  // A pasted link can point to a game hidden by the store filter or already
  // selected. Explain those cases instead of falsely saying the URL is unknown.
  const storeUrlMatches = recordedStorefrontMatches(CATALOG, entered);
  const recordedStoreUrlGame = !syntheticCatalog && storeUrlMatches[0];
  $("search-results").replaceChildren();
  $("catalog-browse").setAttribute("aria-expanded", String(browseAll && !query));
  // Explicit catalog genre labels improve discovery without inventing a
  // mechanic, co-op flag or source-backed match where none is recorded.
  const phraseCandidates = query || browseAll
    ? CATALOG.filter((game) => !chosen.has(game.id)).map((game) => {
      if (!query) return { game, matchedTag: null };
      const nameMatch = [game.name, ...game.aliases].some(value => titleNameMatches(value, query));
      const direct = nameMatch ||
        [game.id, ...(drevenReceipts.has(game.sourceId) ? ["Dreven Games"] : [])]
          .some(value => value.normalize("NFC").toLowerCase().includes(query)) ||
        storeUrlMatches.includes(game);
      const tags = syntheticCatalog
        ? [...(game.mechanics ?? []), ...(game.themes ?? [])] : (game.themes ?? []);
      const matchedTag = direct ? null
        : (tags.find((value) => value.normalize("NFC").toLowerCase().includes(query)) ?? null);
      // Independently reviewed positive Gameplay Facts are searchable as
      // discovery evidence only; unlisted facts never become negative evidence,
      // similarity scores, hard filters, or share-state fields.
      const matchedFactEntry = direct || matchedTag || syntheticCatalog ? null :
        ([...(inlineGameplayFacts?.get(game.id) ?? [])]
          .find(([, label]) => label.normalize("NFC").toLowerCase().includes(query)) ?? null);
      const matchedFact = matchedFactEntry?.[1] ?? null;
      return direct || matchedTag || matchedFact
        ? { game, matchedTag, matchedFact, matchedFactId: matchedFactEntry?.[0],
          searchPriority: nameMatch ? 0 : direct ? 1 : matchedTag ? 2 : 3 } : null;
    }).filter(Boolean)
    : [];
  // A phrase/URL hit always wins. Only when no whole-phrase hit exists,
  // permit AND-search across independently recorded catalog fields.
  // This is discovery over partial positive facts, never inferred similarity.
  const searchTerms = query.split(/\s+/).filter(Boolean);
  // Whole-phrase priority applies within the chosen discovery storefront.
  // A phrase found only in another store must not suppress recorded AND-term
  // matches in this one (store filtering is not a ranking hard constraint).
  const phraseInChosenStore = phraseCandidates.some(({ game }) => store === "all" ||
    game.storeLinks?.some(link => link.store === store));
  const combinedTermFallback = searchTerms.length > 1 && !entered.includes("://") &&
    !phraseInChosenStore;
  const candidates = combinedTermFallback
    ? CATALOG.filter(game => !chosen.has(game.id)).filter(game => {
      const fields = [game.name, ...(game.aliases ?? []), game.id,
        ...(game.themes ?? []), ...(syntheticCatalog ? (game.mechanics ?? []) :
          [...(inlineGameplayFacts?.get(game.id)?.values() ?? [])])];
      return searchTerms.every(term => fields.some(value =>
        value.normalize("NFC").toLowerCase().includes(term)));
    }).map(game => ({ game, matchedTag: null, combinedTerms: true, searchPriority: 4 }))
    : phraseCandidates;
  // Source order breaks ties: identity/URL lookups precede genres and partial facts.
  const matches = candidates.filter(({ game }) => store === "all" ||
    game.storeLinks?.some(link => link.store === store))
    .sort((a, b) => (a.searchPriority ?? 0) - (b.searchPriority ?? 0));
  matchCount = matches.length;
  // Keep the DOM bounded even when a broad search matches the whole catalog.
  // Clamp if a favorite or a changed basket removes the last row on this page.
  const lastPage = Math.max(0, Math.ceil(matchCount / PAGE_SIZE) - 1);
  pageNo = Math.min(pageNo, lastPage);
  const start = pageNo * PAGE_SIZE;
  const shown = matches.slice(start, start + PAGE_SIZE);
  const range = `${start + 1}–${start + shown.length}`;
  for (const [index, { game, matchedTag, matchedFact, matchedFactId, combinedTerms }] of shown.entries()) {
    const row = element("li");
    const button = element("button", `+ ${game.name}`);
    button.type = "button";
    button.setAttribute("aria-label", `Add ${game.name}`);
    if (game.kind !== "game") button.append(element("span", ` · ${game.kind} (${game.id})`, "hint"));
    button.disabled = state.seeds.length >= 5;
    // Native buttons remain tabbable; arrow keys are an optional shortcut
    // through the visible choices, without misrepresenting this as a combobox.
    button.addEventListener("keydown", (event) => {
      if (!["ArrowDown", "ArrowUp", "Escape"].includes(event.key)) return;
      event.preventDefault();
      if (event.key === "Escape") { $("search").focus(); return; }
      const choices = [...$("search-results").querySelectorAll("li > button:not(:disabled)")];
      const index = choices.indexOf(button);
      if (index < 0) return;
      if (event.key === "ArrowUp" && index === 0) $("search").focus();
      else choices[(index + (event.key === "ArrowDown" ? 1 : -1) + choices.length) % choices.length].focus();
    });
    button.addEventListener("click", () => addFavorite(game));
    if (matchedTag || matchedFact) {
      // Keep "Add GAME" as the button name; the matched source evidence is
      // associated for both sighted and assistive-technology users.
      const matchDescription = matchedFact
        ? `Recorded gameplay fact (partial evidence): ${matchedFact}. Other facts may be unrecorded.`
        : `${syntheticCatalog ? "Recorded feature tag" : "Recorded genre"}: ${matchedTag}`;
      const evidence = element("span", matchDescription, "hint");
      evidence.id = `search-match-${index}`;
      button.setAttribute("aria-describedby", evidence.id);
      row.append(button, evidence);
      // Offer the dated source before adding a game; the observed fact does not affect fit.
      if (matchedFactId && $("observation-explorer-entry")?.dataset.observationCatalog === CATALOG_VERSION) {
        const receipt = element("a", `Inspect ${game.name} fact source (new tab)`, "fact-compare-link");
        receipt.href = pinnedFactsLink(game.id, null, $("observation-explorer-entry"), matchedFactId);
        receipt.target = "_blank"; receipt.rel = "noopener noreferrer";
        row.append(receipt);
      }
    } else if (!syntheticCatalog && !game.themes?.length) {
      // Surface the gap during direct name search as well as browsing, before
      // the player spends a basket slot or assigns this game a high weight.
      const evidence = element("span",
        "No recorded genres; recommendations involving this favorite may lack comparable evidence.",
        "hint seed-evidence-warning");
      evidence.id = `search-evidence-${index}`;
      button.setAttribute("aria-describedby", evidence.id);
      row.append(button, evidence);
    } else if (browseAll && !query) {
      row.append(button, element("span", `${syntheticCatalog ? "Recorded themes" : "Recorded genres"}: ${game.themes?.join(", ") || "unknown"}`, "hint"));
    } else {
      row.append(button);
    }
    if (combinedTerms) {
      row.append(element("span",
        "All search words appear in recorded name, ID, genre or selected positive gameplay facts. Partial evidence, not a recommendation fit score.",
        "hint"));
    }
    // Let players inspect recorded storefronts before using a favorite slot.
    // These links are optional navigation only, never ranking or share inputs.
    const storeLinks = renderStoreLinks(game);
    if (storeLinks) row.append(storeLinks);
    // In a real release, reveal how many *selected positive observations* were
    // reviewed before players spend a favorite slot. Zero is an evidence gap,
    // never a claim that the game lacks those gameplay features.
    const evidenceEntry = $("observation-explorer-entry");
    if (!syntheticCatalog && evidenceEntry?.dataset.observationCatalog === CATALOG_VERSION && !matchedFactId) {
      const count = inlineGameplayFacts?.get(game.id)?.size ?? 0;
      row.append(element("span", count
        ? `${count} selected gameplay facts (partial evidence; unrecorded facts unknown).`
        : "No reviewed gameplay facts yet (unknown, not absent).", "hint"));
      const inspect = element("a", `Inspect ${game.name} gameplay evidence (new tab)`, "fact-compare-link");
      inspect.href = pinnedFactsSearchLink(game.id, evidenceEntry);
      inspect.target = "_blank";
      inspect.rel = "noopener noreferrer";
      row.append(inspect);
    }
    $("search-results").append(row);
  }
  if (lastPage) {
    const row = element("li");
    const nav = element("div");
    nav.setAttribute("role", "group");
    nav.setAttribute("aria-label", "Catalog result pages");
    for (const [step, label] of [[-1, "Previous page"], [1, "Next page"]]) {
      const button = element("button", label);
      button.type = "button";
      button.disabled = step < 0 ? pageNo === 0 : pageNo === lastPage;
      button.addEventListener("click", () => {
        pageNo += step;
        drawSearch();
        ($("search-results").querySelector("li > button:not(:disabled)") ?? $("search")).focus();
      });
      nav.append(button);
    }
    row.append(nav);
    $("search-results").append(row);
  }
  // Firefox can add an overflowing list to sequential focus even when its
  // native children already provide keyboard access (Mozilla bug 1921336).
  // Skip only the redundant container stop; keep buttons/links tabbable and
  // retain native scrolling access when there are no actionable descendants.
  const resultsList = $("search-results");
  if (resultsList.querySelector("button:not(:disabled), a[href]")) {
    resultsList.tabIndex = -1;
  } else {
    resultsList.removeAttribute("tabindex");
  }
  const noun = syntheticCatalog ? "fictional profiles" : "catalog profiles";
  const fromStore = store === "all" ? "" : ` with a recorded ${storeNames[store]} link`;
  const selectedStoreUrl = recordedStoreUrlGame && chosen.has(recordedStoreUrlGame.id);
  const filteredStoreUrl = recordedStoreUrlGame && !selectedStoreUrl && store !== "all" &&
    !recordedStoreUrlGame.storeLinks.some(link => link.store === store);
  const unknownStoreUrl = !syntheticCatalog && !recordedStoreUrlGame && entered.includes("://");
  // A chosen title can coexist with still-addable genre/fact matches.
  // Mention that identity without allowing duplicate seeds or hiding other results.
  const selectedSearchNote = selectedNameMatches.length
    ? ` Already in basket: ${selectedNameMatches.map(game => game.name).join(", ")}. Adjust weights above or remove a favorite.`
    : "";
  $("search-hint").textContent = state.seeds.length >= 5 ? "Five games selected. Remove one before adding another."
    : browseAll && !query && !matches.length ? `No available ${noun}${fromStore}. Choose another store or remove a favorite.`
    : browseAll && !query ? `${range} of ${matches.length} available ${noun}${fromStore}.`
    : !query ? (syntheticCatalog ? `Search names, IDs, aliases or recorded feature tags to find ${noun}.` : "Search titles, genres, gameplay facts or store links.")
    : !matches.length && selectedStoreUrl ? `${recordedStoreUrlGame.name} is already in your basket. Adjust its weight or remove it above.`
    : !matches.length && filteredStoreUrl ? `${recordedStoreUrlGame.name} is in the catalog, but the ${storeNames[store]} store filter hides it. Choose All games to add it.`
    : !matches.length && selectedNameMatches.length
      ? `Already in basket: ${selectedNameMatches.map(game => game.name).join(", ")}. Adjust ${selectedNameMatches.length === 1 ? "its weight" : "their weights"} or remove a favorite above.`
    : !matches.length && unknownStoreUrl ? "This URL is not a recorded HTTPS store link in our catalog. Search by game name or choose Browse games; no external URLs are fetched."
    : !matches.length && store !== "all" && candidates.length
      ? `${candidates.length} matching ${candidates.length === 1 ? "game is" : "games are"} hidden by the ${storeNames[store]} store filter. Search all stores to see ${candidates.length === 1 ? "it" : "them"}.`
    : matches.length ? ((lastPage
      ? `${range} of ${matches.length} matching ${noun}${fromStore}.`
      : `${matches.length} matching ${noun}${fromStore}. Enter adds a single match; for multiple matches, Enter or Arrow Down focuses the first choice.`) + selectedSearchNote)
    : store === "all" ? (syntheticCatalog ? "No profiles match. Try another name or recorded tag." :
        "No profiles match. Try another name, genre, gameplay fact or recorded store URL; unrecorded facts remain unknown.")
      : `No ${noun}${fromStore} match this search. Try another name, genre, gameplay fact or store; unrecorded facts remain unknown.`;
  // Offer a real recovery only if at least one unselected game would match
  // outside its discovery-store filter, or a name/tag/fact query has no hits.
  // Unrecorded storefront URLs retain their explicit no-fetch guidance.
  // Never relax ranking hard constraints or replace an already chosen game.
  // At five favorites require removal before offering another Add action.
  const filteredRecovery = state.seeds.length < 5 && store !== "all" &&
    !matches.length && candidates.length > 0;
  const browseRecovery = state.seeds.length < 5 && !!query && !matches.length &&
    !selectedNameMatches.length && !selectedStoreUrl && !unknownStoreUrl && !filteredRecovery;
  $("search-recovery").hidden = !(filteredRecovery || browseRecovery);
  $("search-all-stores").dataset.mode = filteredRecovery ? "all-stores" : "browse";
  $("search-all-stores").textContent = filteredRecovery ? "Search all stores" : "Browse available games";
  $("store-scope").hidden = store === "all";
  $("store-scope-label").textContent = store === "all" ? "" : `Searching: ${storeNames[store]}`;
  $("store-scope-reset").hidden = filteredRecovery;
}
// BEGIN DOCUMENTED CONNECTIONS
// Curated, directed design evidence; not a score, graph expansion or eligibility rule.
// The target card is the available Final Cut edition, but the influences are on the
// original Disco Elysium design. Keep the authored direction in either traversal.
const documentedInfluences = [
  {from: "wikidata:q131438861", to: "wikidata:q127164835",
    explanation: "Esoteric Ebb's developer describes incorporating aspects of the original Disco Elysium into its existing design.",
    url: "https://steamcommunity.com/app/2057760/discussions/0/759556695324210776/"},
  {from: "wikidata:q119711007", to: "wikidata:q127164835",
    explanation: "Sovereign Syndicate's developers cite the original Disco Elysium's health and morale as one starting point for their Hope and Despair system.",
    url: "https://www.crimsonherring.com/sovereign-syndicate-dev-update-jun-2023-discussing-new-hope-and-despair-systems/"}
];
function documentedConnections(basket, result, games, synthetic) {
  const groups = new Map();
  // Do not suggest filter-unknown games as a workaround for hard constraints.
  // Limit this pilot to the unrestricted empty-ranked state, never Bridge.
  if (synthetic || result.ranked.length || !basket.seeds.length ||
      basket.platform !== "any" || basket.coopOnly) return groups;
  const seeds = new Set(basket.seeds.map(seed => seed.id));
  const excluded = new Set(basket.excluded);
  const uncertain = new Set(result.uncertain.filter(item => item.reason === "missing-seed-affinity").map(item => item.id));
  for (const edge of documentedInfluences) {
    if (!games.has(edge.from) || !games.has(edge.to) ||
        seeds.has(edge.from) === seeds.has(edge.to)) continue;
    const candidate = seeds.has(edge.from) ? edge.to : edge.from;
    if (excluded.has(candidate) || !uncertain.has(candidate) ||
        !games.get(candidate).storeLinks?.length) continue;
    if (!groups.has(candidate)) groups.set(candidate, []);
    groups.get(candidate).push(edge);
  }
  return groups;
}
function renderDocumentedConnections(result) {
  const groups = documentedConnections(state, result, BY_ID, syntheticCatalog);
  if (!groups.size) return null;
  const section = element("section", undefined, "documented-connections");
  section.id = "documented-connections";
  section.setAttribute("aria-labelledby", "documented-connections-heading");
  const heading = element("h3", "Documented connections — not ranked");
  heading.id = "documented-connections-heading";
  section.append(heading, element("p",
    "Explore developer-confirmed design influences. These games remain uncertain; this is not a similarity score or a whole-basket match."));
  const list = element("ul");
  for (const [id, edges] of groups) {
    const game = BY_ID.get(id);
    const row = element("li");
    row.dataset.gameId = id;
    row.append(element("strong", game.name));
    for (const edge of edges) {
      row.append(element("p", edge.explanation));
      const source = element("a", "Read developer source (new tab)", "fact-compare-link");
      source.setAttribute("aria-label", `Read ${BY_ID.get(edge.from).name} developer source (new tab)`);
      source.href = edge.url;
      source.target = "_blank";
      source.rel = "noopener noreferrer";
      row.append(source);
    }
    const stores = renderStoreLinks(game);
    if (stores) row.append(stores);
    list.append(row);
  }
  section.append(list);
  return section;
}
// END DOCUMENTED CONNECTIONS
function drawEmptyRecovery(result) {
  const empty = $("empty");
  empty.replaceChildren();
  empty.hidden = !!result.ranked.length;
  if (empty.hidden) return;
  if (!state.seeds.length) {
    empty.append(element("p", "Add a game to start; two or more compare tastes."));
    const browse = element("button", "Browse available games");
    browse.onclick = () => $("intro-browse").click();
    empty.append(browse);
    return;
  }

  // Abstentions are not denied platform support.
  empty.append(element("p", "No rankable recommendations for this basket. Hard filters and hidden results have not been relaxed."));
  // BEGIN REAL EMPTY DISCOVERY
  if (!syntheticCatalog) {
    const connections = renderDocumentedConnections(result);
    if (connections) empty.append(connections);
    else if (state.platform === "any" && !state.coopOnly) {
      const browse = element("button", "Browse available games");
      browse.type = "button";
      browse.onclick = () => $("intro-browse").click();
      empty.append(browse);
    }
  }
  // END REAL EMPTY DISCOVERY
  const list = element("ul", undefined, "empty-reasons");
  const hidden = result.excluded.filter((item) => state.excluded.includes(item.id));
  const failed = result.excluded.filter((item) => item.reason === "hard-constraint-fail" && !state.excluded.includes(item.id));
  const unknown = result.uncertain.filter((item) => item.reason === "hard-constraint-unknown");
  const missing = result.uncertain.filter((item) => item.reason === "missing-seed-affinity");
  const sparseSeeds = state.seeds.filter((seed) => syntheticCatalog
    ? !BY_ID.get(seed.id)?.mechanics?.length : !BY_ID.get(seed.id)?.themes?.length);
  const explain = (count, singular, plural) => {
    if (count) list.append(element("li", `${count} ${count === 1 ? singular : plural}.`));
  };
  explain(hidden.length, "profile was explicitly hidden", "profiles were explicitly hidden");
  explain(failed.length, "profile lacks recorded support for a required filter", "profiles lack recorded support for a required filter");
  explain(unknown.length, "profile has unknown required platform/co-op metadata", "profiles have unknown required platform/co-op metadata");
  explain(missing.length, "profile lacks comparable feature evidence", "profiles lack comparable feature evidence");
  if (missing.length) empty.append(element("p",
    "Missing comparable feature evidence means unknown similarity, not a zero match."));
  if (sparseSeeds.length) {
    list.append(element("li", `${sparseSeeds.map((seed) => BY_ID.get(seed.id).name).join(", ")} ${sparseSeeds.length === 1 ? "has" : "have"} no ${syntheticCatalog ? "mechanics metadata for the 70% evidence threshold" : "recorded genre evidence for this pilot"}. Comparisons must abstain.`));
  }
  if (!list.children.length) list.append(element("li", "No catalog profiles remain outside your basket."));
  empty.append(list);

  const actions = element("div", undefined, "actions empty-actions");
  const addAction = (label, mutate, removedName = null) => {
    const button = element("button", label);
    button.type = "button";
    button.addEventListener("click", () => {
      mutate();
      commit(true);
      $("recommendations").focus();
      if (removedName) announceBasketAction("Removed", removedName);
    });
    actions.append(button);
  };
  // Offer an evidence inspection path without making unknown candidates eligible.
  if (result.uncertain.length) {
    const inspect = element("button", `Review ${result.uncertain.length} uncertain games`);
    inspect.setAttribute("aria-controls", "uncertainty");
    inspect.onclick = () => { $("uncertainty").open = true; $("uncertainty-title").focus(); };
    actions.append(inspect);
  }
  if (hidden.length) addAction(`Restore ${hidden.length} hidden ${hidden.length === 1 ? "profile" : "profiles"}`, () => { state.excluded = []; });
  // Strict constraints change only by explicit player action.
  if ((failed.length || unknown.length) && state.platform !== "any") addAction("Allow any platform", () => { state.platform = "any"; });
  if ((failed.length || unknown.length) && state.coopOnly) addAction("Remove co-op requirement", () => { state.coopOnly = false; });
  for (const seed of sparseSeeds) {
    const name = BY_ID.get(seed.id).name;
    addAction(`Remove ${name} from basket`, () => { state.seeds = state.seeds.filter((item) => item.id !== seed.id); }, name);
  }
  if (actions.children.length) empty.append(actions);
}

// BEGIN BOUNDED PARTITION
// Small historical catalogs retain their established presentation. Above 96
// profiles, keep the data partition but mount only a page while it is open.
const PARTITION_PAGE_SIZE = 24;
let partitionItems = [], partitionPage = 0, partitionControls;
function paintPartition() {
  const list = $("partition-list"), details = $("uncertainty");
  if (!details.open) {
    list.replaceChildren();
    partitionPage = 0;
    partitionControls.wrap.hidden = true;
    return;
  }
  const pages = Math.max(1, Math.ceil(partitionItems.length / PARTITION_PAGE_SIZE));
  partitionPage = Math.min(partitionPage, pages - 1);
  const start = partitionPage * PARTITION_PAGE_SIZE;
  const shown = partitionItems.slice(start, start + PARTITION_PAGE_SIZE);
  drawPartitionRows(shown);
  shown.forEach((item, index) => { list.children[index].dataset.gameId = item.id; });
  const { wrap, label, first, previous, next } = partitionControls;
  wrap.hidden = false;
  label.textContent = shown.length
    ? `Showing ${start + 1}–${start + shown.length} of ${partitionItems.length} profiles · Page ${partitionPage + 1} of ${pages}`
    : "No uncertain or excluded profiles.";
  const focused = document.activeElement;
  first.disabled = previous.disabled = partitionPage === 0;
  next.disabled = partitionPage + 1 >= pages;
  // A disabled navigation button cannot retain focus reliably at a boundary.
  // The list remains a stable, programmatic focus target before its row links.
  if ([first, previous, next].some(button => button.disabled && focused === button)) list.focus();
}
function updatePartition(items) {
  if (!partitionControls) {
    const list = $("partition-list"), wrap = element("div"), label = element("p");
    wrap.id = "partition-pagination";
    wrap.hidden = true;
    label.id = "partition-page-status";
    label.setAttribute("aria-live", "polite");
    label.setAttribute("aria-atomic", "true");
    const buttons = element("div", undefined, "actions");
    const button = (id, title, change) => {
      const node = element("button", title);
      node.id = id;
      node.type = "button";
      node.setAttribute("aria-controls", "partition-list");
      node.addEventListener("click", () => { partitionPage = change(); paintPartition(); });
      buttons.append(node);
      return node;
    };
    const first = button("partition-first", "First page", () => 0);
    const previous = button("partition-prev", "Previous page", () => Math.max(0, partitionPage - 1));
    const next = button("partition-next", "Next page", () => partitionPage + 1);
    wrap.append(label, buttons);
    list.before(wrap);
    list.tabIndex = -1;
    list.setAttribute("aria-describedby", label.id);
    partitionControls = { wrap, label, first, previous, next };
    $("uncertainty").addEventListener("toggle", paintPartition);
  }
  partitionItems = items;
  partitionPage = 0;
  paintPartition();
}
// END BOUNDED PARTITION
function drawResults() {
  const result = recommend(state);
  $("results").replaceChildren();
  const visible = compactResults ? result.ranked.slice(0, 5) : result.ranked;
  visible.forEach((item, index) => {
    const game = BY_ID.get(item.id);
    const card = element("li", undefined, "card"); card.dataset.gameId = item.id;
    const top = element("div", undefined, "card-top");
    const title = element("div", undefined, "card-title");
    title.append(element("h3", game.name), element("p", game.description ?? (syntheticCatalog ? "Description unavailable for this profile." : `Recorded genre labels: ${game.themes?.join(", ") || "unknown"}. No sourced description or artwork.`), "hint"));
    if (game.kind !== "game") title.append(element("p", `Type: ${game.kind}`, "hint"));
    if (!syntheticCatalog && /^wikidata:q[0-9]+$/.test(game.id)) {
      const itemLink = element("a", "View Wikidata source");
      itemLink.href = `https://www.wikidata.org/wiki/${game.id.split(":")[1].toUpperCase()}`;
      itemLink.target = "_blank";
      itemLink.rel = "noopener noreferrer";
      title.append(itemLink);
    }
    const stores = renderStoreLinks(game);
    if (stores) title.append(stores);
    // Keep the first store action at the same height when disclosing the publisher.
    if (drevenReceipts.has(game.sourceId))
      title.append(element("p", "Dreven Games · creator-associated; no ranking boost.", "hint"));
    const fit = element("div", undefined, "fit");
    const blendSelection = state.mode === "blend" && item.blend;
    const score = blendSelection ? item.blend.objective : item.scores[state.mode === "blend" ? "arithmetic" : state.mode];
    const scoreLabel = blendSelection ? "selection objective / 1" : state.mode === "blend" ? "average fit / 1" : "fit / 1";
    fit.append(element("strong", score.toFixed(3)), element("small", scoreLabel));
    // Blend's list-level marginal objective is not a candidate's source-backed
    // affinity. Even at objective zero, the candidate can share genres with
    // multiple seeds once earlier results have covered their taste strands.
    const noGenreOverlap = !syntheticCatalog && item.scores.arithmetic === 0;
    const noWholeBasketOverlap = !syntheticCatalog && state.mode === "intersection" && item.scores.intersection === 0;
    const zeroBlendGain = !syntheticCatalog && blendSelection && item.blend.objective === 0 && item.scores.arithmetic > 0;
    if (noGenreOverlap) {
      fit.append(element("small", "No recorded genre overlap with any favorite", "fit-warning"));
    } else if (noWholeBasketOverlap) {
      fit.append(element("small", "No recorded genre overlap with at least one favorite", "fit-warning"));
    } else if (zeroBlendGain) {
      fit.append(element("small", "No additional uncovered-strand gain here; some genres still overlap", "fit-warning"));
    }
    top.append(element("span", String(index + 1).padStart(2, "0"), "rank"), title, fit);
    card.append(top);
    // Technical identifiers and source-filter fields are available on demand;
    // keep per-seed affinities, compromise warnings and coverage visible in the list.
    const technicalMetadata = element("p", `Entity: ${game.kind} · ${game.id} · ${syntheticCatalog ? "Platforms" : "Recorded platforms (not exhaustive)"}: ${game.platforms?.join(", ") ?? "unknown"} · Co-op: ${game.coop == null ? "unknown" : game.coop ? "yes" : "no"}`, "metadata");
    const affinities = element("div", undefined, "affinities");
    item.evidence.forEach((pair) => {
      const row = element("div", undefined, "affinity");
      row.append(element("span", `${syntheticCatalog ? "Match to" : "Recorded genre score vs"} ${BY_ID.get(pair.id).name}`), element("b", pair.affinity.toFixed(3)));
      affinities.append(row);
    });
    card.append(affinities);
    const why = element("details", undefined, "explanation");
    why.append(element("summary", noGenreOverlap || noWholeBasketOverlap || zeroBlendGain
      ? `Why ${game.name} appears in this list`
      : `Why ${game.name} matches your basket`));
    for (const pair of item.evidence) {
      const favorite = BY_ID.get(pair.id);
      if (syntheticCatalog) {
        why.append(element("p", `${favorite.name} — shared: ${pair.shared.join(", ") || "none"}. Seed tags not shared: ${pair.notShared.join(", ") || "none"}.`));
      } else {
        // An additional, explicitly uniform genre-mass explanation, NOT the
        // score used for this ranked list. No fabricated tag importance.
        const proxy = observedGenreMass(game, favorite);
        if (proxy === null) {
          why.append(element("p", `${favorite.name} — genre-mass comparison unavailable: recorded genres are missing. Unknown is not a zero match.`));
        } else {
          const percent = weight => (weight * 100).toFixed(1) + "%";
          const gaps = proxy.favoriteGaps.map(entry =>
            `${entry.tag} (${percent(entry.mass)})`).join(", ") || "none";
          why.append(element("p", `${favorite.name} — equal-weight genre proxy (not used for ranking): ${percent(proxy.shared)} observed overlap; ${percent(proxy.favoriteResidual)} favorite genre weight not represented at equal emphasis. Residual genres: ${gaps}. Uniform weights are experimental, not source-supplied importance.`));
        }
      }
    }
    if (item.blend) why.append(element("p", `Blend selection objective: ${item.blend.objective.toFixed(3)}; average fit: ${item.scores.arithmetic.toFixed(3)}; uncovered-strand gain: ${item.blend.gain.toFixed(3)}; relevance weight λ: ${state.lambda}.`));
    if (state.mode === "intersection" && score === 0) why.append(element("p", syntheticCatalog
      ? "No overlap with at least one seed: this is not a strong whole-basket match."
      : "No recorded genre overlap with at least one favorite: not a demonstrated whole-basket match."));
    if (!syntheticCatalog && (noGenreOverlap || noWholeBasketOverlap)) why.append(element("p",
      "Missing recorded overlap does not prove unrelated gameplay. Unrecorded mechanics and other facts remain unknown."));
    why.append(element("p", syntheticCatalog
      ? `Comparable feature weight: ${Math.round(item.evidenceCoverage * 100)}%. Mechanics use 70% and themes 30%; popularity is not used.`
      : `Observed comparable feature weight: ${Math.round(item.evidenceCoverage * 100)}% of the full model (genre labels only, internally held in the themes field). Mechanics are unknown; similarities are exploratory and popularity is not used.`));
    why.append(technicalMetadata);
    card.append(why);
    // Why-game remains the first card summary.
    const observedOverlap = renderObservedOverlap(game);
    if (observedOverlap) card.append(observedOverlap);
    const footer = element("div", undefined, "card-footer");
    footer.append(element("span", `Evidence coverage: ${Math.round(item.evidenceCoverage * 100)}%`, "hint"));
    const factsLink = recommendationFactComparison(game);
    if (factsLink) footer.append(factsLink);
    const add = element("button", "Add to favorites", "add-result");
    add.type = "button";
    add.setAttribute("aria-label", `Add to favorites: ${game.name}`);
    add.disabled = state.seeds.length >= 5;
    if (add.disabled) add.title = "Remove a favorite to add another game";
    add.addEventListener("click", () => addFavorite(game, index));
    footer.append(add);
    const hide = element("button", "Hide result"); hide.type = "button";
    hide.setAttribute("aria-label", `Hide ${game.name}`);
    hide.addEventListener("click", () => {
      state.excluded.push(item.id);
      commit(false);
      // Keep keyboard users in the results at the same position after the
      // clicked card is replaced; use the results heading when none remain.
      const status = $("status");
      status.textContent = `${game.name} hidden. ${status.textContent}`;
      const cards = [...$("results").querySelectorAll(".card")];
      const nextCard = cards[Math.min(index, cards.length - 1)];
      (nextCard?.querySelector(".card-footer button:not(:disabled)") ?? $("recommendations")).focus();
    });
    footer.append(hide); card.append(footer);
    // Real-player compact cards keep quantitative evidence in a native disclosure.
    if (!syntheticCatalog) {
      const positive = item.evidence.filter(pair => pair.affinity > 0).length;
      title.querySelector("p.hint").textContent = positive
        ? `Recorded genre overlap with ${positive} of ${item.evidence.length} favorites.`
        : "No recorded genre overlap; gameplay similarity remains unknown.";
      const source = title.querySelector('a[href^="https://www.wikidata.org/"]');
      if (source) why.append(source);
      why.insertBefore(fit, why.children[1]);
      why.insertBefore(affinities, why.children[2]);
      why.append(footer.querySelector("span.hint"));
    }
    $("results").append(card);
  });
  drawEmptyRecovery(result);
  const view = $("results-view");
  view.hidden = result.ranked.length <= 5;
  view.setAttribute("aria-pressed", String(compactResults));
  view.textContent = compactResults ? `Show all ${result.ranked.length} recommendations` : "Show top 5 recommendations";
  // Count actual absence of overlap, not Blend's marginal list objective.
  const zeroFit = !syntheticCatalog ? visible.filter((item) => item.scores.arithmetic === 0).length : 0;
  const partialIntersection = !syntheticCatalog && state.mode === "intersection"
    ? visible.filter((item) => item.scores.intersection === 0 && item.scores.arithmetic > 0).length : 0;
  if (!syntheticCatalog) $("status").textContent = conciseRealResultStatus(visible.length, result, zeroFit, partialIntersection); else
  $("status").textContent = `${visible.length} of ${result.ranked.length} ranked shown · ${result.uncertain.length} uncertain · ${result.excluded.length} excluded (including seeds and hidden results).` +
    (zeroFit ? ` ${zeroFit} shown with zero demonstrated basket fit; these are exploratory, not positive matches.` : "") +
    (partialIntersection ? ` ${partialIntersection} lack recorded genre overlap with at least one favorite; not demonstrated whole-basket matches.` : "");
  $("uncertainty-title").textContent = `Uncertain (${result.uncertain.length}) and excluded (${result.excluded.length}) profiles`;
  // BEGIN PARTITION DISPATCH
  const partition = [...result.uncertain, ...result.excluded];
  if (CATALOG.length > 96) updatePartition(partition);
  else drawPartitionRows(partition);
}
function drawPartitionRows(items) {
  // END PARTITION DISPATCH
  $("partition-list").replaceChildren();
  for (const item of items) {
    const reason = item.reason === "seed" ? reasons.seed
      : state.excluded.includes(item.id) ? "hidden by you"
      : item.reason === "hard-constraint-fail" ? hardFilterExplanation(BY_ID.get(item.id))
      : item.reason === "hard-constraint-unknown" ? hardUnknownExplanation(BY_ID.get(item.id))
      : reasons[item.reason] ?? item.reason;
    // The mixed partition must identify each row's status without relying
    // on its position, color, or the collapsed disclosure heading.
    const row = element("li", `${item.status === "excluded" ? "Excluded" : "Uncertain"} · ${BY_ID.get(item.id).name}: ${reason}.`);
    // Optional source inspection does not qualify unknown hard-filter support.
    // A pinned fact lookup also works when no reviewed observation is available.
    if (item.reason !== "seed") {
      const game = BY_ID.get(item.id);
      const stores = renderStoreLinks(game);
      if (stores) row.append(" · Store listing (not compatibility proof): ", stores);
      const entry = $("observation-explorer-entry");
      if (!syntheticCatalog && entry?.dataset.observationCatalog === CATALOG_VERSION) {
        const facts = element("a", `Inspect available gameplay evidence for ${game.name} (new tab)`, "fact-compare-link");
        facts.href = pinnedFactsSearchLink(game.id, entry);
        facts.target = "_blank";
        facts.rel = "noopener noreferrer";
        row.append(" · Gameplay facts (partial or unknown; not compatibility proof): ", facts);
      }
    }
    // A mistaken hide must be reversible without also restoring every other
    // exclusion. This is an explicit player action, never a filter fallback.
    if (state.excluded.includes(item.id)) {
      const restoreOne = element("button", "Restore this game");
      restoreOne.type = "button";
      restoreOne.setAttribute("aria-label", `Restore ${BY_ID.get(item.id).name}`);
      restoreOne.addEventListener("click", () => {
        state.excluded = state.excluded.filter((id) => id !== item.id);
        commit(false);
        // The clicked row is rebuilt; leave focus on a persistent, visible
        // native summary rather than dropping keyboard users into the body.
        $("uncertainty-title").focus();
        $("status").textContent = `${BY_ID.get(item.id).name} restored from hidden games. Required filters are unchanged. ${$("status").textContent}`;
      });
      row.append(" ", restoreOne);
    }
    $("partition-list").append(row);
  }
}
function render(rebuildSeeds) {
  $("seed-count").textContent = `${state.seeds.length} / 5 games`;
  if (!syntheticCatalog) $("mobile-favorites").textContent = `${state.seeds.length} / 5 games · ${state.seeds.length ? "Edit favorites" : "Choose favorites"}`;
  $("mode").value = state.mode; $("platform").value = state.platform; $("coop").checked = state.coopOnly;
  $("lambda").value = String(state.lambda); $("lambda-value").value = String(state.lambda);
  $("blend-control").hidden = state.mode !== "blend";
  $("mode-note").textContent = notes[state.mode];
  if (!syntheticCatalog) renderRealFilterSummary();
  $("restore").hidden = state.excluded.length === 0;
  $("restore").textContent = state.excluded.length === 1 ? "Restore 1 hidden game" : `Restore all ${state.excluded.length} hidden games`;
  // Changes to weights, ranking mode and hard filters must not close the
  // favorite-pair disclosure or drop keyboard focus: pair identities only
  // change when the seed list is rebuilt.
  if (rebuildSeeds) {
    drawSeeds();
    renderFavoriteFactComparisons();
  }
  drawSearch(); drawResults(); renderBridge(state);
}
$("search").addEventListener("input", () => {
  pageNo = 0;
  browseAll = !$("search").value.trim() && $("store-filter").value !== "all";
  drawSearch();
});
$("store-filter").addEventListener("change", () => { browseAll = true; pageNo = 0; drawSearch(); });
$("search-all-stores").addEventListener("click", () => {
  const browse = $("search-all-stores").dataset.mode === "browse";
  $("store-filter").value = "all";
  pageNo = 0;
  if (browse) {
    // A failed search becomes explicit catalog discovery; only the search
    // controls change, never the weighted basket, filters, exclusions or URL.
    $("search").value = "";
    browseAll = true;
  }
  drawSearch();
  // Move focus off the vanished recovery button onto the first available game.
  const first = $("search-results").querySelector("li > button:not(:disabled)");
  (first ?? $("search")).focus();
});
$("browse-close").addEventListener("click", () => {
  $("browse-options").hidden = true;
  $("intro-browse").focus();
});
$("store-scope-reset").addEventListener("click", () => {
  $("store-filter").value = "all";
  pageNo = 0;
  drawSearch();
  ($("search-results").querySelector("li > button:not(:disabled)") ?? $("search")).focus();
});
$("search").addEventListener("keydown", (event) => {
  // Composition keys belong to the input method, not catalog navigation.
  if (event.isComposing || event.keyCode === 229) return;
  // Escape from a result returns to the search field (above). A second Escape
  // clears the query or closes an open Browse list without touching the basket,
  // selected store, hard filters or the versioned share URL.
  if (event.key === "Escape" && ($("search").value || browseAll)) {
    event.preventDefault();
    $("search").value = "";
    browseAll = false;
    pageNo = 0;
    drawSearch();
    return;
  }
  const choices = $("search-results").querySelectorAll("li > button:not(:disabled)");
  const first = choices[0];
  if (!first) return;
  if (event.key === "Enter" && $("search").value.trim()) {
    event.preventDefault();
    // An ambiguous search must not silently pick the first catalog entry.
    if (matchCount === 1) first.click();
    else first.focus();
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    first.focus();
  }
});
$("mode").addEventListener("change", (event) => { state.mode = event.target.value; commit(); });
$("platform").addEventListener("change", (event) => { state.platform = event.target.value; commit(); });
$("coop").addEventListener("change", (event) => { state.coopOnly = event.target.checked; commit(); });
$("lambda").addEventListener("input", (event) => { state.lambda = Number(event.target.value); commit(); });
$("results-view").addEventListener("click", () => { compactResults = !compactResults; drawResults(); $("results-view").focus(); });
$("restore").addEventListener("click", () => { state.excluded = []; commit(); $("recommendations").focus(); });
$("clear").addEventListener("click", () => { state = { ...state, seeds: [], excluded: [] }; $("search").value = ""; commit(true); $("search").focus(); announceBasketAction("Basket cleared"); });
$("reset").addEventListener("click", () => { state = initialState(); $("search").value = ""; commit(true); $("search").focus(); announceBasketAction("Sample basket restored"); });
$("error-recover").addEventListener("click", () => { $("reset").click(); $("recommendations").focus(); });
$("share").addEventListener("click", async () => {
  const url = new URL(location.href); url.hash = encodeState(state);
  $("share-link").value = url.href; $("share-box").hidden = false;
  const focus = document.activeElement;
  try { await navigator.clipboard.writeText(url.href); if ($("share-link").value === url.href) $("share-status").textContent = "Basket link copied. It includes weights, filters, exclusions, and both versions."; }
  catch {
    if ($("share-link").value !== url.href) return;
    $("share-status").textContent = "Copy the URL manually. Your basket is fully encoded in it.";
    if (document.activeElement === focus && (focus === $("share") || focus === document.body)) { $("share-link").focus(); $("share-link").select(); }
  }
});
showCatalogIdentity();
if (!syntheticCatalog) prepareRealQuickPath();
$("search").placeholder = `Search ${CATALOG.length} ${syntheticCatalog ? "fictional profiles or features" : "real games or genres"}…`;
$("versions").textContent = `Catalog: ${CATALOG_VERSION} (${DEMO_SNAPSHOT.kind}) · Method: ${METHOD_VERSION} · Ranking: P03 harmonic / uncovered-strand baselines.`;
document.querySelector(".skip").addEventListener("click", (event) => { event.preventDefault(); $("recommendations").focus(); });
window.addEventListener("hashchange", readLocation);
readLocation();
bindBridgeControls(() => state, (settings) => { state.bridge = settings; commit(false); });

// A clearly disclosed editorial shortcut changes search only, never ranking.
$("catalog-browse").addEventListener("click", () => {
  const filtered = $("store-filter").value !== "all";
  $("store-filter").value = "all";
  browseAll = filtered || !browseAll; pageNo = 0;
  $("search").value = "";
  drawSearch();
});
$("dreven-browse").addEventListener("click", () => {
  browseAll = false; pageNo = 0;
  $("store-filter").value = "all";
  $("search").value = "Dreven Games";
  drawSearch();
  $("search").focus();
  announceBasketAction("Browsing Dreven Games");
});
// First-screen actions preserve the shared basket; catalog discovery is not a reset.
$("intro-sample").addEventListener("click", () => { $("reset").click(); $("recommendations").focus(); });
// Start an empty basket from the first screen without relaxing hard filters.
// Reuse the accessible Clear action to preserve share and focus behavior.
$("intro-empty").addEventListener("click", () => { $("clear").click(); });
$("intro-browse").addEventListener("click", () => {
  if ($("browse-options")) $("browse-options").hidden = false;
  browseAll = true; pageNo = 0;
  $("store-filter").value = "all";
  $("search").value = "";
  drawSearch();
  ($("search-results").querySelector("button:not(:disabled)") ?? $("search")).focus();
});
