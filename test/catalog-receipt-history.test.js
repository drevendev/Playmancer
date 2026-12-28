import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

// Frozen reference from master 9d5b53839994d0b86e18ec85c3520634c20230fa, before receipt compaction.
// New snapshots may extend the production table, but must not alter these
// historical outputs (including link order, labels, and destinations).
const historicalCounts = [
  ["multi-store-genre-pilot-2026-10-28",3],
  ["multi-store-genre-pilot-30-2026-10-28",4],
  ["multi-store-genre-pilot-31-2026-11-24",5],
  ["multi-store-genre-pilot-35-2026-11-24",6],
  ["multi-store-genre-pilot-51-2026-11-25",8],
  ["multi-store-identity-candidate-54-2026-11-26",10],
  ["multi-store-identity-candidate-58-2026-11-27",12],
  ["multi-store-identity-candidate-62-2026-11-27",14],
  ["multi-store-identity-candidate-66-2026-11-28",16],
  ["multi-store-identity-candidate-70-2026-11-28",18],
  ["multi-store-identity-candidate-74-2026-11-28",20],
  ["multi-store-identity-candidate-78-2026-11-29",22],
  ["multi-store-identity-candidate-84-2026-11-29",24],
  ["multi-store-identity-candidate-87-2026-11-29",26],
  ["multi-store-identity-candidate-90-2026-11-30",28],
  ["multi-store-identity-candidate-95-2026-12-01",30],
  ["multi-store-identity-candidate-101-2026-12-01",32],
  ["multi-store-identity-candidate-104-2026-12-01",34],
  ["multi-store-identity-candidate-107-2026-12-02",36],
  ["multi-store-identity-candidate-110-2026-12-02",38],
  ["multi-store-identity-candidate-112-2026-12-02",40],
  ["multi-store-identity-candidate-115-2026-12-03",42],
  ["multi-store-identity-candidate-116-2026-12-03",44],
  ["multi-store-identity-candidate-119-2026-12-03",46],
  ["multi-store-identity-candidate-121-2026-12-04",48],
  ["multi-store-identity-candidate-122-2026-12-04",51],
  ["multi-store-identity-candidate-125-2026-12-04",53],
  ["multi-store-identity-candidate-127-2026-12-05",56],
  ["multi-store-identity-alias-enrichment-127-2026-12-05",58],
  ["multi-store-identity-candidate-129-2026-12-05",60],
  ["multi-store-identity-candidate-131-2026-12-06",62],
  ["multi-store-identity-candidate-133-2026-12-06",64],
  ["multi-store-identity-candidate-134-2026-12-06",66],
  ["multi-store-identity-candidate-135-2026-12-07",68],
  ["multi-store-identity-candidate-137-2026-12-07",70],
  ["multi-store-identity-candidate-138-2026-12-07",72],
  ["multi-store-identity-candidate-140-2026-12-08",74],
  ["multi-store-identity-candidate-142-2026-12-08",76],
  ["multi-store-identity-candidate-144-2026-12-09",78],
  ["multi-store-identity-candidate-146-2026-12-09",80],
  ["multi-store-identity-candidate-148-2026-12-10",82],
  ["multi-store-identity-candidate-150-2026-12-10",84],
  ["multi-store-identity-candidate-151-2026-12-10",86],
  ["multi-store-identity-candidate-152-2026-12-11",88],
  ["multi-store-identity-candidate-155-2026-12-11",90],
  ["multi-store-identity-candidate-156-2026-12-11",92],
  ["multi-store-identity-candidate-157-2026-12-12",94],
  ["multi-store-identity-candidate-158-2026-12-12",96],
  ["multi-store-identity-candidate-159-2026-12-12",98],
  ["multi-store-identity-candidate-161-2026-12-12",100],
  ["multi-store-identity-candidate-162-2026-12-13",102],
  ["multi-store-identity-candidate-166-2026-12-13",104],
  ["multi-store-identity-candidate-168-2026-12-13",106],
  ["multi-store-identity-candidate-171-2026-12-15",108],
  ["multi-store-identity-candidate-174-2026-12-15",110],
  ["multi-store-identity-candidate-175-2026-12-16",112],
  ["multi-store-identity-candidate-177-2026-12-16",114],
  ["multi-store-identity-candidate-178-2026-12-16",116],
  ["multi-store-identity-candidate-181-2026-12-17",118],
  ["multi-store-identity-candidate-182-2026-12-17",120],
  ["multi-store-identity-candidate-183-2026-12-17",122],
  ["multi-store-identity-candidate-185-2026-12-18",124],
  ["multi-store-identity-candidate-186-2026-12-18",126],
  ["multi-store-identity-candidate-187-2026-12-18",128],
  ["multi-store-identity-candidate-189-2026-12-19",130],
  ["multi-store-identity-candidate-190-2026-12-20",132],
  ["multi-store-identity-candidate-191-2026-12-20",134],
  ["multi-store-identity-candidate-192-2026-12-20",136],
  ["multi-store-identity-candidate-194-2026-12-21",138],
  ["multi-store-identity-candidate-195-2026-12-22",140],
  ["multi-store-identity-candidate-196-2026-12-23",142],
  ["multi-store-identity-candidate-198-2026-12-23",144],
  ["multi-store-identity-candidate-200-2026-12-23",146],
  ["multi-store-identity-candidate-201-2026-12-24",148],
  ["multi-store-identity-candidate-203-2026-12-24",150],
  ["multi-store-identity-candidate-204-2026-12-26",152],
  ["multi-store-identity-candidate-206-2026-12-26",154],
  ["multi-store-identity-candidate-207-2026-12-26",156],
  ["multi-store-identity-candidate-208-2026-12-27",158],
  ["multi-store-identity-candidate-209-2026-12-27",160],
  ["multi-store-identity-candidate-210-2026-12-27",162],
  ["multi-store-identity-candidate-212-2026-12-28",164],
  ["multi-store-identity-candidate-213-2026-12-28",166],
];
const historicalLinks = [
  ["Original Wikidata games","docs/REAL_PILOT.md"],
  ["Seven added Wikidata games","docs/REAL_EXPANSION.md"],
  ["Six new Wikidata games","docs/REAL_EXPANSION_30.md"],
  ["Bellbloom source receipt","docs/REAL_EXPANSION_31.md"],
  ["Four reviewed Steam game receipts","examples/reviewed-steam-batch-2026-11-24.json"],
  ["51-game expansion receipts","docs/REAL_EXPANSION_51.md"],
  ["Sixteen reviewed Steam game receipts","examples/reviewed-steam-batch-2026-11-25.json"],
  ["Mixed-store expansion receipts","docs/REVIEWED_MIXED_54.md"],
  ["Three reviewed mixed-store game receipts","examples/reviewed-mixed-batch-2026-11-26.json"],
  ["58-game mixed-store expansion receipts","docs/REVIEWED_MIXED_58.md"],
  ["Four additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-11-27.json"],
  ["62-game mixed-store expansion receipts","docs/REVIEWED_MIXED_62.md"],
  ["Four additional reviewed game receipts","examples/reviewed-mixed-batch-2026-11-27b.json"],
  ["66-game mixed-store expansion receipts","docs/REVIEWED_MIXED_66.md"],
  ["Four additional reviewed game receipts","examples/reviewed-mixed-batch-2026-11-28.json"],
  ["70-game expansion receipts","docs/REVIEWED_MIXED_70.md"],
  ["Four additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-11-28b.json"],
  ["74-game expansion receipts","docs/REVIEWED_MIXED_74.md"],
  ["Four additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-11-28c.json"],
  ["78-game expansion receipts","docs/REVIEWED_MIXED_78.md"],
  ["Four additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-11-29.json"],
  ["84-game expansion receipts","docs/REVIEWED_MIXED_84.md"],
  ["Six additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-11-29b.json"],
  ["87-game expansion receipts","docs/REVIEWED_MIXED_87.md"],
  ["Three additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-11-29c.json"],
  ["90-game expansion receipts","docs/REVIEWED_MIXED_90.md"],
  ["Three additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-11-30a.json"],
  ["95-game expansion receipts","docs/REVIEWED_MIXED_95.md"],
  ["Five additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-12-01a.json"],
  ["101-game expansion receipts","docs/REVIEWED_MIXED_101.md"],
  ["Six additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-12-01b.json"],
  ["104-game expansion receipts","docs/REVIEWED_MIXED_104.md"],
  ["Three additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-12-01c.json"],
  ["107-game expansion receipts","docs/REVIEWED_MIXED_107.md"],
  ["Three additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-12-02a.json"],
  ["110-game expansion receipts","docs/REVIEWED_MIXED_110.md"],
  ["Three additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-12-02b.json"],
  ["112-game expansion receipts","docs/REVIEWED_MIXED_112.md"],
  ["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-12-02c.json"],
  ["115-game expansion receipts","docs/REVIEWED_MIXED_115.md"],
  ["Three additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-12-03a.json"],
  ["116-game expansion receipts","docs/REVIEWED_MIXED_116.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-2026-12-03b.json"],
  ["119-game expansion receipts","docs/REVIEWED_MIXED_119.md"],
  ["Three additional reviewed Steam receipts","examples/reviewed-mixed-batch-2026-12-03c.json"],
  ["121-game expansion receipts","docs/REVIEWED_MIXED_121.md"],
  ["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-2026-12-04.json"],
  ["122-game expansion receipts","docs/REVIEWED_MIXED_122.md"],
  ["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-122-2026-12-04.json"],
  ["Existing-game storefront enrichment","examples/reviewed-store-enrichment-2026-12-04.json"],
  ["125-game expansion receipts","docs/REVIEWED_MIXED_125.md"],
  ["Three additional reviewed Steam receipts","examples/reviewed-mixed-batch-125-2026-12-04.json"],
  ["127-game expansion receipts","docs/REVIEWED_MIXED_127.md"],
  ["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-127-2026-12-05.json"],
  ["Existing-game alternate-title enrichment","examples/reviewed-alias-enrichment-2026-12-05.json"],
  ["Cyrillic title enrichment","docs/REVIEWED_ALIAS_127_CYRILLIC.md"],
  ["Reviewed Cyrillic title receipt","examples/reviewed-alias-enrichment-127-cyrillic-2026-12-05.json"],
  ["129-game expansion receipts","docs/REVIEWED_MIXED_129.md"],
  ["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-129-2026-12-05.json"],
  ["131-game expansion receipts","docs/REVIEWED_MIXED_131.md"],
  ["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-131-2026-12-06.json"],
  ["133-game expansion receipts","docs/REVIEWED_MIXED_133.md"],
  ["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-133-2026-12-06.json"],
  ["134-game expansion receipts","docs/REVIEWED_MIXED_134.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-134-2026-12-06.json"],
  ["135-game expansion receipts","docs/REVIEWED_MIXED_135.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-135-2026-12-07.json"],
  ["137-game expansion receipts","docs/REVIEWED_MIXED_137.md"],
  ["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-137-2026-12-07.json"],
  ["138-game expansion receipts","docs/REVIEWED_MIXED_138.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-138-2026-12-07.json"],
  ["140-game expansion receipts","docs/REVIEWED_MIXED_140.md"],
  ["Two additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-140-2026-12-08.json"],
  ["142-game expansion receipts","docs/REVIEWED_MIXED_142.md"],
  ["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-142-2026-12-08.json"],
  ["144-game expansion receipts","docs/REVIEWED_MIXED_144.md"],
  ["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-144-2026-12-09.json"],
  ["146-game expansion receipts","docs/REVIEWED_MIXED_146.md"],
  ["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-146-2026-12-09.json"],
  ["148-game expansion receipts","docs/REVIEWED_MIXED_148.md"],
  ["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-148-2026-12-10.json"],
  ["150-game expansion receipts","docs/REVIEWED_MIXED_150.md"],
  ["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-150-2026-12-10.json"],
  ["151-game expansion receipts","docs/REVIEWED_MIXED_151.md"],
  ["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-151-2026-12-10.json"],
  ["152-game expansion receipts","docs/REVIEWED_MIXED_152.md"],
  ["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-152-2026-12-11.json"],
  ["155-game expansion receipts","docs/REVIEWED_MIXED_155.md"],
  ["Three additional reviewed Steam receipts","examples/reviewed-mixed-batch-155-2026-12-11.json"],
  ["156-game expansion receipts","docs/REVIEWED_MIXED_156.md"],
  ["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-156-2026-12-11.json"],
  ["157-game expansion receipts","docs/REVIEWED_MIXED_157.md"],
  ["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-157-2026-12-12.json"],
  ["158-game expansion receipts","docs/REVIEWED_MIXED_158.md"],
  ["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-158-2026-12-12.json"],
  ["159-game expansion receipts","docs/REVIEWED_MIXED_159.md"],
  ["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-159-2026-12-12.json"],
  ["161-game expansion receipts","docs/REVIEWED_MIXED_161.md"],
  ["Two additional reviewed mixed storefront receipts","examples/reviewed-mixed-batch-161-2026-12-12.json"],
  ["162-game expansion receipts","docs/REVIEWED_MIXED_162.md"],
  ["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-162-2026-12-13.json"],
  ["166-game expansion receipts","docs/REVIEWED_MIXED_166.md"],
  ["Four additional reviewed Steam receipts","examples/reviewed-mixed-batch-166-2026-12-13.json"],
  ["168-game expansion receipts","docs/REVIEWED_MIXED_168.md"],
  ["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-168-2026-12-13.json"],
  ["171-game expansion receipts","docs/REVIEWED_MIXED_171.md"],
  ["Three additional reviewed Steam receipts","examples/reviewed-mixed-batch-171-2026-12-15.json"],
  ["174-game expansion receipts","docs/REVIEWED_MIXED_174.md"],
  ["Three additional reviewed Steam receipts","examples/reviewed-mixed-batch-174-2026-12-15.json"],
  ["175-game expansion receipts","docs/REVIEWED_MIXED_175.md"],
  ["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-175-2026-12-16.json"],
  ["177-game expansion receipts","docs/REVIEWED_MIXED_177.md"],
  ["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-177-2026-12-16.json"],
  ["178-game expansion receipts","docs/REVIEWED_MIXED_178.md"],
  ["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-178-2026-12-16.json"],
  ["181-game expansion receipts","docs/REVIEWED_MIXED_181.md"],
  ["Three additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-181-2026-12-17.json"],
  ["182-game expansion receipts","docs/REVIEWED_MIXED_182.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-182-2026-12-17.json"],
  ["183-game expansion receipts","docs/REVIEWED_MIXED_183.md"],
  ["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-183-2026-12-17.json"],
  ["185-game expansion receipts","docs/REVIEWED_MIXED_185.md"],
  ["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-185-2026-12-18.json"],
  ["186-game expansion receipts","docs/REVIEWED_MIXED_186.md"],
  ["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-186-2026-12-18.json"],
  ["187-game expansion receipts","docs/REVIEWED_MIXED_187.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-187-2026-12-18.json"],
  ["189-game expansion receipts","docs/REVIEWED_MIXED_189.md"],
  ["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-189-2026-12-19.json"],
  ["190-game expansion receipts","docs/REVIEWED_MIXED_190.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-190-2026-12-20.json"],
  ["191-game expansion receipts","docs/REVIEWED_MIXED_191.md"],
  ["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-191-2026-12-20.json"],
  ["192-game expansion receipts","docs/REVIEWED_MIXED_192.md"],
  ["One additional reviewed Steam receipt","examples/reviewed-mixed-batch-192-2026-12-20.json"],
  ["194-game expansion receipts","docs/REVIEWED_MIXED_194.md"],
  ["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-194-2026-12-21.json"],
  ["195-game expansion receipts","docs/REVIEWED_MIXED_195.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-195-2026-12-22.json"],
  ["196-game expansion receipts","docs/REVIEWED_MIXED_196.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-196-2026-12-23.json"],
  ["198-game expansion receipts","docs/REVIEWED_MIXED_198.md"],
  ["Two additional reviewed Steam receipts","examples/reviewed-mixed-batch-198-2026-12-23.json"],
  ["200-game expansion receipts","docs/REVIEWED_MIXED_200.md"],
  ["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-200-2026-12-23.json"],
  ["201-game expansion receipts","docs/REVIEWED_MIXED_201.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-201-2026-12-24.json"],
  ["203-game expansion receipts","docs/REVIEWED_MIXED_203.md"],
  ["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-203-2026-12-24.json"],
  ["204-game expansion receipts","docs/REVIEWED_MIXED_204.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-204-2026-12-26.json"],
  ["206-game expansion receipts","docs/REVIEWED_MIXED_206.md"],
  ["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-206-2026-12-26.json"],
  ["207-game expansion receipts","docs/REVIEWED_MIXED_207.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-207-2026-12-26.json"],
  ["208-game expansion receipts","docs/REVIEWED_MIXED_208.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-208-2026-12-27.json"],
  ["209-game expansion receipts","docs/REVIEWED_MIXED_209.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-209-2026-12-27.json"],
  ["210-game expansion receipts","docs/REVIEWED_MIXED_210.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-210-2026-12-27.json"],
  ["212-game expansion receipts","docs/REVIEWED_MIXED_212.md"],
  ["Two additional reviewed mixed-store receipts","examples/reviewed-mixed-batch-212-2026-12-28.json"],
  ["213-game expansion receipts","docs/REVIEWED_MIXED_213.md"],
  ["One additional reviewed mixed-store receipt","examples/reviewed-mixed-batch-213-2026-12-28.json"],
  ["Dreven Games storefronts","docs/STOREFRONTS.md"],
];

test("all historical snapshot receipt rows retain exact accessible links and order", async () => {
  const source = await readFile(new URL("../src/demo-ui.js", import.meta.url), "utf8");
  const matches = [...source.matchAll(/function renderCatalogReceipts\(\) \{[\s\S]*?\n\}/g)];
  assert.equal(matches.length, 1);
  const base = "https://github.com/drevendev/Playmancer/blob/9d5b53839994d0b86e18ec85c3520634c20230fa/";
  function append(...items) { this.children.push(...items); }
  const element = (tag, label, className) => ({
    tag, label, className, children: [], append,
  });
  const render = new Function("CATALOG_VERSION", "catalogReceiptBase", "element",
    matches[0][0] + "\nreturn renderCatalogReceipts();");
  for (const [id, count] of historicalCounts) {
    const row = render(id, () => base, element);
    assert.equal(row.tag, "span", id);
    assert.equal(row.className, "source-receipts", id);
    const expected = [...historicalLinks.slice(0, count - 1), historicalLinks.at(-1)];
    const children = ["Snapshot field receipts: "];
    for (const [index, [label, path]] of expected.entries()) {
      if (index) children.push("; ");
      children.push({
        ...element("a", label),
        href: base + path,
        target: "_blank",
        rel: "noopener noreferrer",
      });
    }
    assert.deepEqual(row.children, children, id);
  }
  for (const id of ["synthetic-demo-1", "", "unknown", null,
    "multi-store-identity-candidate-116-2026-12-03-future",
    "MULTI-STORE-IDENTITY-CANDIDATE-116-2026-12-03"]) {
    assert.equal(render(id, () => { throw new Error("unexpected receipt base"); }, element), null, String(id));
  }
});

test("receipt table can append an exact future ID without changing historical links", async () => {
  const source = await readFile(new URL("../src/demo-ui.js", import.meta.url), "utf8");
  const begin = "  // BEGIN CATALOG RECEIPT TABLE (strict JSON, shared with checkout-based acceptance)\n";
  const end = "  // END CATALOG RECEIPT TABLE\n";
  assert.equal(source.split(begin).length, 2);
  assert.equal(source.split(end).length, 2);
  const declaration = source.split(begin)[1].split(end)[0];
  const prefix = "  const receiptTable = ";
  assert.ok(declaration.startsWith(prefix) && declaration.endsWith(";\n"));
  const table = JSON.parse(declaration.slice(prefix.length, -2));
  assert.equal(new Set(table.history.map(([id]) => id)).size, table.history.length);
  const future = "synthetic-future-receipt-test-only";
  assert.ok(!table.history.some(([id]) => id === future));
  table.history.push([future, ["Future test receipt", "docs/test-only.md"]]);
  const changed = source.replace(declaration, () => prefix + JSON.stringify(table) + ";\n");
  const render = new Function("CATALOG_VERSION", "catalogReceiptBase", "element",
    changed.match(/function renderCatalogReceipts\(\) \{[\s\S]*?\n\}/)[0] + "\nreturn renderCatalogReceipts();");
  const element = (tag, label, className) => ({
    tag, label, className, children: [], append(...items) { this.children.push(...items); },
  });
  const paths = id => render(id, () => "base/", element).children.filter(item => item.tag === "a")
    .map(item => item.href);
  const old = paths(historicalCounts.at(-1)[0]);
  assert.deepEqual(old, historicalLinks.map(([, path]) => "base/" + path));
  assert.deepEqual(paths(future), [...old.slice(0, -1), "base/docs/test-only.md", old.at(-1)]);
  assert.equal(render(future + "-unknown", () => { throw new Error("unknown"); }, element), null);
});
