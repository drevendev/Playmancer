import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

test("static build is self-contained and byte-identical on repeat", async () => {
  const out = await mkdtemp(join(tmpdir(), "playmancer-build-"));
  try {
    const script = fileURLToPath(new URL("../scripts/build-demo.mjs", import.meta.url));
    const run = () => execFileSync(process.execPath, [script, out]);
    run(); const first = await readFile(join(out, "index.html"));
    const firstWorker = await readFile(join(out, "bridge-worker.js"));
    const firstCss = await readFile(join(out, "player.css"));
    run(); assert.deepEqual(await readFile(join(out, "index.html")), first);
    assert.deepEqual(await readFile(join(out, "player.css")), firstCss);
    assert.deepEqual(await readFile(join(out, "bridge-worker.js")), firstWorker);
    const html = first.toString("utf8");
    assert.match(html, /synthetic-demo-1/);
    assert.doesNotMatch(html, /<script[^>]+src=/i);
    assert.doesNotMatch(html, /^\s*(?:import|export)\s/m);
    assert.ok(first.byteLength < 100_000);
    assert.ok(first.byteLength < 95_000, `external CSS must restore meaningful HTML headroom (actual ${first.byteLength} bytes)`);
    assert.doesNotMatch(html, /250-profile route limit/, "small immutable catalog omits unreachable large-catalog guard");
    assert.doesNotMatch(html, /No recorded genre overlap with any favorite|Unrecorded mechanics and other facts remain unknown/,
      "fictional preview must not ship real-only evidence-gap labels");
    assert.ok(html.includes('<link rel="stylesheet" href="./player.css">'));
    assert.doesNotMatch(html, /<style>/);
    assert.doesNotMatch(html, /recordedStoreUrlGame|selectedStoreUrl|filteredStoreUrl|unknownStoreUrl|storeUrlMatches/,
      "fictional bundle must omit unreachable recorded-storefront recovery and match references");
    // Run the emitted identity predicate without real-store state in scope.
    // A non-title hit must fall through to feature matching, not throw.
    const directMatch = html.match(/const direct = nameMatch \|\|[\s\S]*?(?=const tags = syntheticCatalog)/);
    assert.ok(directMatch, "emitted fictional search retains its identity predicate");
    const direct = new Function("nameMatch", "game", "query", directMatch[0] + "return direct;");
    const game = { id: "demo:ember", sourceId: "authored-demo" };
    assert.equal(direct(true, game, "ember"), true);
    assert.equal(direct(false, game, "demo:ember"), true);
    assert.equal(direct(false, game, "combat"), false);
    assert.match(html, /function renderStoreLinks\(\) \{ return null; \}/,
      "fictional bundle omits the real-catalog store-link renderer");
    assert.doesNotMatch(html, /selectedNameMatches|Already in basket:/,
      "fictional bundle must omit real-catalog-only selected-game recovery");
    assert.doesNotMatch(html, /combinedTermFallback|All search words appear in recorded name/,
      "fictional bundle must omit real-catalog-only partial-fact AND search");
    assert.doesNotMatch(html, /search-recovery|search-all-stores|const candidates = query \|\| browseAll/,
      "fictional bundle must not ship real-only filter recovery controls or state");
    // Execute the shared pagination statements from the emitted fictional bundle.
    // The real-only storefront stripping must not erase these initializers.
    const pagination = html.match(/matchCount = matches\.length;[\s\S]*?const shown = matches\.slice\(start, start \+ PAGE_SIZE\);/);
    assert.ok(pagination, "emitted search keeps pagination initialization");
    const paginate = new Function("matches", "pageNo", "PAGE_SIZE",
      "let matchCount;" + pagination[0] + "return { matchCount, lastPage, pageNo, shown };");
    assert.deepEqual(paginate([], 12, 8), { matchCount: 0, lastPage: 0, pageNo: 0, shown: [] });
    const games = Array.from({ length: 9 }, (_, i) => i);
    assert.deepEqual(paginate(games, 0, 8).shown, games.slice(0, 8));
    assert.deepEqual(paginate(games, 10, 8), { matchCount: 9, lastPage: 1, pageNo: 1, shown: [8] });
    assert.deepEqual(paginate(Array.from({ length: 248 }, (_, i) => i), 30, 8).shown,
      [240, 241, 242, 243, 244, 245, 246, 247]);
    assert.ok(firstCss.byteLength > 0 && firstCss.byteLength < 20_000);
    assert.match(html, /id="results-view"/);
    // The fictional bundle must keep basket comparisons inert and must not
    // leak or invoke the real-only, version-bound observation deep-link code.
    assert.match(html, /function renderFavoriteFactComparisons\(\)/);
    assert.doesNotMatch(html, /function pinnedFactsLink/);
    assert.doesNotMatch(html, /function catalogReceiptBase/);
    assert.match(html, /function renderCatalogReceipts\(\) \{ return null; \}/);
    assert.match(html, /function renderBasketEvidence\(\) \{ return null; \}/);
    assert.doesNotMatch(html, /Compare recorded facts between favorites/);
    assert.doesNotMatch(html, /\/\* Compact mobile cards retain match evidence\. \*\//);
    assert.ok(firstWorker.byteLength > 0 && firstWorker.byteLength < 40_000);
    assert.match(firstWorker.toString("utf8"), /self\.onmessage =/);
    const expectedRevision = process.env.PLAYMANCER_REVISION ?? process.env.GITHUB_SHA ?? "unpublished";
    assert.ok(firstWorker.toString("utf8").startsWith(`// playmancer-revision:${expectedRevision}\n`));
    assert.match(html, /new Worker\(new URL\("\.\/bridge-worker\.js"/);
    assert.equal(await readFile(join(out, ".nojekyll"), "utf8"), "");
  } finally { await rm(out, { recursive: true, force: true }); }
});


test("fixed fictional inline pilot policy preserves source, worker and explicit catalog behavior", async () => {
  const out = await mkdtemp(join(tmpdir(), "playmancer-pilot-policy-"));
  try {
    const { DEMO_SNAPSHOT } = await import("../src/demo.js");
    const { reviewedPilot } = await import("../src/bridge-preview.js");
    const script = fileURLToPath(new URL("../scripts/build-demo.mjs", import.meta.url));
    const build = (dir, ...args) => execFileSync(process.execPath, [script, dir, ...args]);
    const readPolicy = source => {
      const start = "function reviewedPilot(";
      const end = "function buildBridgePreview(";
      assert.equal(source.split(start).length, 2);
      assert.equal(source.split(end).length, 2);
      const from = source.indexOf(start), to = source.indexOf(end);
      assert.ok(to > from);
      return new Function(source.slice(from, to) + "\nreturn reviewedPilot;")();
    };
    const defaultDir = join(out, "default");
    build(defaultDir);
    const html = await readFile(join(defaultDir, "index.html"), "utf8");
    const worker = await readFile(join(defaultDir, "bridge-worker.js"), "utf8");
    assert.equal(DEMO_SNAPSHOT.snapshotId, "synthetic-demo-1");
    assert.equal(reviewedPilot(DEMO_SNAPSHOT.snapshotId), false);
    assert.match(html, /function reviewedPilot\(\) \{ return false; \}/);
    assert.equal(readPolicy(html)(DEMO_SNAPSHOT.snapshotId), reviewedPilot(DEMO_SNAPSHOT.snapshotId));

    // An explicitly supplied snapshot may use a different ID. Keep even the
    // unusual legacy pilot-prefix semantics in the general builder/worker.
    const customId = "wikidata-genre-pilot-custom-test";
    const snapshot = join(out, "explicit.json");
    await writeFile(snapshot, JSON.stringify({ ...DEMO_SNAPSHOT, snapshotId: customId }));
    const customDir = join(out, "explicit");
    build(customDir, "--catalog", snapshot);
    const customHtml = await readFile(join(customDir, "index.html"), "utf8");
    const customWorker = await readFile(join(customDir, "bridge-worker.js"), "utf8");
    assert.ok(customHtml.includes(customId));
    assert.doesNotMatch(customHtml, /function reviewedPilot\(\) \{ return false; \}/);
    assert.equal(customWorker, worker, "fixed inline specialization must not change worker bytes");
    const explicit = readPolicy(customHtml), workerPolicy = readPolicy(worker);
    for (const id of [
      DEMO_SNAPSHOT.snapshotId, customId, "multi-store-genre-pilot-custom-test",
      "multi-store-identity-candidate-107-2026-12-02",
      "multi-store-identity-candidate-110-2026-12-02",
      "multi-store-identity-candidate-112-2026-12-02",
      "multi-store-identity-candidate-115-2026-12-03",
      "multi-store-identity-candidate-116-2026-12-03",
      "multi-store-identity-candidate-119-2026-12-03",
      "multi-store-identity-candidate-121-2026-12-04",
      "multi-store-identity-candidate-122-2026-12-04",
      "multi-store-identity-candidate-125-2026-12-04",
      "multi-store-identity-candidate-127-2026-12-05",
      "multi-store-identity-alias-enrichment-127-2026-12-05", "multi-store-identity-alias-enrichment-127-2026-12-05-future",
      "multi-store-identity-candidate-129-2026-12-05", "multi-store-identity-candidate-129-2026-12-05-future",
      "multi-store-identity-candidate-131-2026-12-06", "multi-store-identity-candidate-131-2026-12-06-future",
      "multi-store-identity-candidate-133-2026-12-06", "multi-store-identity-candidate-133-2026-12-06-future",
      "multi-store-identity-candidate-134-2026-12-06", "multi-store-identity-candidate-134-2026-12-06-future",
      "multi-store-identity-candidate-135-2026-12-07", "multi-store-identity-candidate-135-2026-12-07-future",
      "multi-store-identity-candidate-137-2026-12-07", "multi-store-identity-candidate-137-2026-12-07-future",
      "multi-store-identity-candidate-138-2026-12-07", "multi-store-identity-candidate-138-2026-12-07-future",
      "multi-store-identity-candidate-140-2026-12-08", "multi-store-identity-candidate-140-2026-12-08-future",
      "multi-store-identity-candidate-142-2026-12-08", "multi-store-identity-candidate-142-2026-12-08-future",
      "multi-store-identity-candidate-144-2026-12-09", "multi-store-identity-candidate-144-2026-12-09-future",
      "multi-store-identity-candidate-146-2026-12-09", "multi-store-identity-candidate-146-2026-12-09-future",
      "multi-store-identity-candidate-148-2026-12-10", "multi-store-identity-candidate-148-2026-12-10-future",
      "multi-store-identity-candidate-150-2026-12-10", "multi-store-identity-candidate-150-2026-12-10-future",
      "multi-store-identity-candidate-151-2026-12-10", "multi-store-identity-candidate-151-2026-12-10-future",
      "multi-store-identity-candidate-152-2026-12-11", "multi-store-identity-candidate-152-2026-12-11-future",
      "multi-store-identity-candidate-155-2026-12-11", "multi-store-identity-candidate-155-2026-12-11-future",
      "multi-store-identity-candidate-156-2026-12-11", "multi-store-identity-candidate-156-2026-12-11-future",
      "multi-store-identity-candidate-157-2026-12-12", "multi-store-identity-candidate-157-2026-12-12-future",
      "multi-store-identity-candidate-158-2026-12-12", "multi-store-identity-candidate-158-2026-12-12-future",
      "multi-store-identity-candidate-159-2026-12-12", "multi-store-identity-candidate-159-2026-12-12-future",
      "multi-store-identity-candidate-161-2026-12-12", "multi-store-identity-candidate-161-2026-12-12-future",
      "multi-store-identity-candidate-162-2026-12-13", "multi-store-identity-candidate-162-2026-12-13-future",
      "multi-store-identity-candidate-166-2026-12-13", "multi-store-identity-candidate-166-2026-12-13-future",
      "multi-store-identity-candidate-168-2026-12-13", "multi-store-identity-candidate-168-2026-12-13-future",
      "multi-store-identity-candidate-171-2026-12-15", "multi-store-identity-candidate-171-2026-12-15-future",
      "multi-store-identity-candidate-174-2026-12-15", "multi-store-identity-candidate-174-2026-12-15-future",
      "multi-store-identity-candidate-175-2026-12-16", "multi-store-identity-candidate-175-2026-12-16-future",
      "multi-store-identity-candidate-177-2026-12-16", "multi-store-identity-candidate-177-2026-12-16-future",
      "multi-store-identity-candidate-178-2026-12-16", "multi-store-identity-candidate-178-2026-12-16-future",
      "multi-store-identity-candidate-181-2026-12-17", "multi-store-identity-candidate-181-2026-12-17-future",
      "multi-store-identity-candidate-182-2026-12-17", "multi-store-identity-candidate-182-2026-12-17-future",
      "multi-store-identity-candidate-183-2026-12-17", "multi-store-identity-candidate-183-2026-12-17-future",
      "multi-store-identity-candidate-185-2026-12-18", "multi-store-identity-candidate-185-2026-12-18-future",
      "multi-store-identity-candidate-186-2026-12-18", "multi-store-identity-candidate-186-2026-12-18-future",
      "multi-store-identity-candidate-187-2026-12-18", "multi-store-identity-candidate-187-2026-12-18-future",
      "multi-store-identity-candidate-189-2026-12-19", "multi-store-identity-candidate-189-2026-12-19-future",
      "multi-store-identity-candidate-190-2026-12-20", "multi-store-identity-candidate-190-2026-12-20-future",
      "multi-store-identity-candidate-191-2026-12-20", "multi-store-identity-candidate-191-2026-12-20-future",
      "multi-store-identity-candidate-192-2026-12-20", "multi-store-identity-candidate-192-2026-12-20-future",
      "multi-store-identity-candidate-194-2026-12-21", "multi-store-identity-candidate-194-2026-12-21-future",
      "multi-store-identity-candidate-195-2026-12-22", "multi-store-identity-candidate-195-2026-12-22-future",
      "multi-store-identity-candidate-196-2026-12-23", "multi-store-identity-candidate-196-2026-12-23-future",
      "multi-store-identity-candidate-198-2026-12-23", "multi-store-identity-candidate-198-2026-12-23-future",
      "multi-store-identity-candidate-200-2026-12-23", "multi-store-identity-candidate-200-2026-12-23-future",
      "multi-store-identity-candidate-201-2026-12-24", "multi-store-identity-candidate-201-2026-12-24-future",
      "multi-store-identity-candidate-203-2026-12-24", "multi-store-identity-candidate-203-2026-12-24-future",
      "multi-store-identity-candidate-204-2026-12-26", "multi-store-identity-candidate-204-2026-12-26-future",
      "multi-store-identity-candidate-206-2026-12-26", "multi-store-identity-candidate-206-2026-12-26-future",
      "multi-store-identity-candidate-207-2026-12-26", "multi-store-identity-candidate-207-2026-12-26-future",
      "multi-store-identity-candidate-208-2026-12-27", "multi-store-identity-candidate-208-2026-12-27-future",
      "multi-store-identity-candidate-209-2026-12-27", "multi-store-identity-candidate-209-2026-12-27-future",
      "multi-store-identity-candidate-210-2026-12-27", "multi-store-identity-candidate-210-2026-12-27-future",
      "multi-store-identity-candidate-212-2026-12-28", "multi-store-identity-candidate-212-2026-12-28-future",
      "multi-store-identity-candidate-213-2026-12-28", "multi-store-identity-candidate-213-2026-12-28-future",
      "multi-store-identity-candidate-214-2026-12-28", "multi-store-identity-candidate-214-2026-12-28-future",
      "multi-store-identity-candidate-216-2026-12-28", "multi-store-identity-candidate-216-2026-12-28-future",
      "multi-store-identity-candidate-218-2026-12-29", "multi-store-identity-candidate-218-2026-12-29-future",
      "multi-store-identity-candidate-220-2026-12-29", "multi-store-identity-candidate-220-2026-12-29-future",
      "multi-store-identity-candidate-221-2026-12-29", "multi-store-identity-candidate-221-2026-12-29-future",
      "multi-store-identity-candidate-223-2026-12-30", "multi-store-identity-candidate-223-2026-12-30-future",
      "multi-store-identity-candidate-225-2026-12-30", "multi-store-identity-candidate-225-2026-12-30-future",
      "multi-store-identity-candidate-235-2026-12-30", "multi-store-identity-candidate-235-2026-12-30-future",
      "multi-store-identity-candidate-241-2026-12-31", "multi-store-identity-candidate-241-2026-12-31-future",
      "multi-store-identity-candidate-246-2026-12-31", "multi-store-identity-candidate-246-2026-12-31-future",
      "multi-store-identity-candidate-249-2026-12-31", "multi-store-identity-candidate-249-2026-12-31-future",
      "multi-store-identity-candidate-252-2027-01-01", "multi-store-identity-candidate-252-2027-01-01-future",
      "multi-store-identity-candidate-256-2027-01-01", "multi-store-identity-candidate-256-2027-01-01-future",
      "multi-store-identity-candidate-260-2027-01-01", "multi-store-identity-candidate-260-2027-01-01-future",
      "multi-store-identity-candidate-264-2027-01-02", "multi-store-identity-candidate-264-2027-01-02-future",
      "multi-store-identity-candidate-267-2027-01-02", "multi-store-identity-candidate-267-2027-01-02-future",
      "multi-store-identity-candidate-111-2026-12-02", "unreviewed-custom",
    ]) {
      assert.equal(explicit(id), reviewedPilot(id), id);
      assert.equal(workerPolicy(id), reviewedPilot(id), id);
    }
    assert.equal(explicit(customId), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-110-2026-12-02"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-112-2026-12-02"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-115-2026-12-03"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-116-2026-12-03"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-119-2026-12-03"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-121-2026-12-04"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-122-2026-12-04"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-125-2026-12-04"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-127-2026-12-05"), true);
    assert.equal(workerPolicy("multi-store-identity-alias-enrichment-127-2026-12-05"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-129-2026-12-05"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-129-2026-12-05-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-131-2026-12-06"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-131-2026-12-06-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-133-2026-12-06"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-134-2026-12-06"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-135-2026-12-07"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-137-2026-12-07"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-138-2026-12-07"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-140-2026-12-08"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-142-2026-12-08"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-144-2026-12-09"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-146-2026-12-09"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-148-2026-12-10"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-150-2026-12-10"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-151-2026-12-10"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-152-2026-12-11"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-155-2026-12-11"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-156-2026-12-11"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-157-2026-12-12"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-158-2026-12-12"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-159-2026-12-12"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-161-2026-12-12"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-162-2026-12-13"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-166-2026-12-13"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-168-2026-12-13"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-171-2026-12-15"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-174-2026-12-15"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-175-2026-12-16"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-177-2026-12-16"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-178-2026-12-16"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-181-2026-12-17"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-182-2026-12-17"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-183-2026-12-17"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-185-2026-12-18"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-186-2026-12-18"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-187-2026-12-18"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-189-2026-12-19"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-190-2026-12-20"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-191-2026-12-20"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-192-2026-12-20"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-194-2026-12-21"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-195-2026-12-22"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-196-2026-12-23"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-198-2026-12-23"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-200-2026-12-23"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-201-2026-12-24"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-133-2026-12-06-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-134-2026-12-06-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-135-2026-12-07-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-137-2026-12-07-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-138-2026-12-07-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-140-2026-12-08-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-142-2026-12-08-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-144-2026-12-09-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-146-2026-12-09-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-148-2026-12-10-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-150-2026-12-10-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-151-2026-12-10-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-152-2026-12-11-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-155-2026-12-11-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-156-2026-12-11-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-157-2026-12-12-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-158-2026-12-12-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-159-2026-12-12-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-161-2026-12-12-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-162-2026-12-13-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-166-2026-12-13-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-168-2026-12-13-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-171-2026-12-15-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-174-2026-12-15-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-175-2026-12-16-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-177-2026-12-16-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-178-2026-12-16-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-181-2026-12-17-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-182-2026-12-17-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-183-2026-12-17-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-185-2026-12-18-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-186-2026-12-18-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-187-2026-12-18-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-189-2026-12-19-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-190-2026-12-20-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-191-2026-12-20-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-192-2026-12-20-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-194-2026-12-21-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-195-2026-12-22-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-196-2026-12-23-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-198-2026-12-23-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-200-2026-12-23-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-201-2026-12-24-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-203-2026-12-24"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-203-2026-12-24-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-204-2026-12-26"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-206-2026-12-26"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-207-2026-12-26"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-208-2026-12-27"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-209-2026-12-27"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-210-2026-12-27"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-212-2026-12-28"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-213-2026-12-28"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-214-2026-12-28"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-216-2026-12-28"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-218-2026-12-29"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-220-2026-12-29"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-221-2026-12-29"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-223-2026-12-30"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-225-2026-12-30"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-235-2026-12-30"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-241-2026-12-31"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-246-2026-12-31"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-249-2026-12-31"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-252-2027-01-01"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-256-2027-01-01"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-260-2027-01-01"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-264-2027-01-02"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-267-2027-01-02"), true);
    assert.equal(workerPolicy("multi-store-identity-candidate-204-2026-12-26-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-206-2026-12-26-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-207-2026-12-26-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-208-2026-12-27-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-209-2026-12-27-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-210-2026-12-27-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-212-2026-12-28-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-213-2026-12-28-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-214-2026-12-28-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-216-2026-12-28-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-218-2026-12-29-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-220-2026-12-29-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-221-2026-12-29-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-223-2026-12-30-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-225-2026-12-30-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-235-2026-12-30-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-241-2026-12-31-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-246-2026-12-31-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-249-2026-12-31-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-252-2027-01-01-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-256-2027-01-01-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-260-2027-01-01-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-264-2027-01-02-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-267-2027-01-02-future"), false);
    assert.equal(workerPolicy("multi-store-identity-alias-enrichment-127-2026-12-05-future"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-117-2026-12-03"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-114-2026-12-03"), false);
    assert.equal(workerPolicy("multi-store-identity-candidate-111-2026-12-02"), false);
  } finally { await rm(out, { recursive: true, force: true }); }
});
