"""223-profile full release: exact local or hosted evidence binding and historical replay."""
import json
import os
from hosted_validation import validate_hosted_identity
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BATCH = ROOT / "examples/reviewed-mixed-batch-223-2026-12-30.json"
CYRILLIC = ROOT / "examples/reviewed-alias-enrichment-127-cyrillic-2026-12-05.json"
ALIAS = ROOT / "examples/reviewed-alias-enrichment-2026-12-05.json"
ENRICHMENT = ROOT / "examples/reviewed-store-enrichment-2026-12-04.json"
ARTIFACTS = ROOT / ".test-artifacts"


def exercise_release(work, *, count, previous, catalog_id, evidence_id, check_additions=None):
    """Run the full 223-game regression suite on its original build or an additive successor."""
    ARTIFACTS.mkdir(exist_ok=True)
    original = work / "candidate223.json"
    subprocess.run(["node", "scripts/import-reviewed-mixed.mjs", "examples/catalog.multistore-221.real.json",
                    str(BATCH), str(original)], cwd=ROOT, check=True)
    assert original.read_bytes() == (ROOT / "examples/catalog.multistore-223.real.json").read_bytes()
    snapshot = ROOT / f"examples/catalog.multistore-{count}.real.json"
    assert json.loads(snapshot.read_text())["games"][:223] == json.loads(original.read_text())["games"]
    site, historical = work / "site", work / "historical"
    for folder, size in ((site, count), (historical, previous)):
        flag = f"--candidate-{size}"
        subprocess.run(["node", "scripts/build-release.mjs", str(folder), flag], cwd=ROOT, check=True)
        subprocess.run(["python3", "scripts/release-preflight.py", str(folder), flag], cwd=ROOT, check=True)
    rows = [(row, BATCH.name) for row in json.loads(BATCH.read_text())["games"]]
    assert len(rows) == 2 and sum(len(row["stores"]) for row, _ in rows) == 2
    new_rows = rows[:]
    for name in ("reviewed-mixed-batch-221-2026-12-29.json", "reviewed-mixed-batch-220-2026-12-29.json", "reviewed-mixed-batch-218-2026-12-29.json", "reviewed-mixed-batch-216-2026-12-28.json", "reviewed-mixed-batch-214-2026-12-28.json", "reviewed-mixed-batch-213-2026-12-28.json", "reviewed-mixed-batch-212-2026-12-28.json", "reviewed-mixed-batch-210-2026-12-27.json", "reviewed-mixed-batch-209-2026-12-27.json", "reviewed-mixed-batch-208-2026-12-27.json", "reviewed-mixed-batch-207-2026-12-26.json", "reviewed-mixed-batch-206-2026-12-26.json", "reviewed-mixed-batch-204-2026-12-26.json", "reviewed-mixed-batch-203-2026-12-24.json", "reviewed-mixed-batch-201-2026-12-24.json", "reviewed-mixed-batch-200-2026-12-23.json", "reviewed-mixed-batch-198-2026-12-23.json", "reviewed-mixed-batch-196-2026-12-23.json", "reviewed-mixed-batch-195-2026-12-22.json", "reviewed-mixed-batch-194-2026-12-21.json", "reviewed-mixed-batch-192-2026-12-20.json", "reviewed-mixed-batch-191-2026-12-20.json", "reviewed-mixed-batch-190-2026-12-20.json", "reviewed-mixed-batch-189-2026-12-19.json", "reviewed-mixed-batch-187-2026-12-18.json", "reviewed-mixed-batch-186-2026-12-18.json", "reviewed-mixed-batch-185-2026-12-18.json", "reviewed-mixed-batch-183-2026-12-17.json", "reviewed-mixed-batch-182-2026-12-17.json", "reviewed-mixed-batch-181-2026-12-17.json", "reviewed-mixed-batch-178-2026-12-16.json", "reviewed-mixed-batch-177-2026-12-16.json", "reviewed-mixed-batch-175-2026-12-16.json", "reviewed-mixed-batch-174-2026-12-15.json", "reviewed-mixed-batch-171-2026-12-15.json", "reviewed-mixed-batch-168-2026-12-13.json", "reviewed-mixed-batch-166-2026-12-13.json", "reviewed-mixed-batch-162-2026-12-13.json", "reviewed-mixed-batch-161-2026-12-12.json", "reviewed-mixed-batch-159-2026-12-12.json", "reviewed-mixed-batch-158-2026-12-12.json", "reviewed-mixed-batch-157-2026-12-12.json", "reviewed-mixed-batch-156-2026-12-11.json", "reviewed-mixed-batch-155-2026-12-11.json", "reviewed-mixed-batch-152-2026-12-11.json", "reviewed-mixed-batch-151-2026-12-10.json", "reviewed-mixed-batch-150-2026-12-10.json", "reviewed-mixed-batch-148-2026-12-10.json", "reviewed-mixed-batch-146-2026-12-09.json", "reviewed-mixed-batch-144-2026-12-09.json", "reviewed-mixed-batch-142-2026-12-08.json", "reviewed-mixed-batch-140-2026-12-08.json", "reviewed-mixed-batch-138-2026-12-07.json", "reviewed-mixed-batch-137-2026-12-07.json", "reviewed-mixed-batch-135-2026-12-07.json", "reviewed-mixed-batch-134-2026-12-06.json", "reviewed-mixed-batch-133-2026-12-06.json", "reviewed-mixed-batch-131-2026-12-06.json", "reviewed-mixed-batch-129-2026-12-05.json", "reviewed-mixed-batch-127-2026-12-05.json", "reviewed-mixed-batch-125-2026-12-04.json", "reviewed-mixed-batch-122-2026-12-04.json", "reviewed-mixed-batch-2026-12-04.json", "reviewed-mixed-batch-2026-12-03c.json", "reviewed-mixed-batch-2026-12-03b.json", "reviewed-mixed-batch-2026-12-03a.json", "reviewed-mixed-batch-2026-12-02c.json", "reviewed-mixed-batch-2026-12-02b.json", "reviewed-mixed-batch-2026-12-02a.json", "reviewed-mixed-batch-2026-12-01c.json", "reviewed-mixed-batch-2026-12-01b.json", "reviewed-mixed-batch-2026-12-01a.json", "reviewed-mixed-batch-2026-11-30a.json", "reviewed-mixed-batch-2026-11-29c.json", "reviewed-mixed-batch-2026-11-29b.json", "reviewed-mixed-batch-2026-11-29.json", "reviewed-mixed-batch-2026-11-28c.json", "reviewed-mixed-batch-2026-11-28b.json", "reviewed-mixed-batch-2026-11-28.json", "reviewed-mixed-batch-2026-11-27b.json", "reviewed-mixed-batch-2026-11-27.json", "reviewed-mixed-batch-2026-11-26.json"):
        rows += [(row, name) for row in json.loads((ROOT / "examples" / name).read_text())["games"]]
    enrichment = json.loads(ENRICHMENT.read_text())
    matches = [i for i, (row, _) in enumerate(rows) if row["name"] == "Everlasting Summer"]
    assert len(matches) == 1
    i = matches[0]
    row, _ = rows[i]
    rows[i] = ({**row, "stores": [*row["stores"], enrichment["store"]]}, ENRICHMENT.name)
    new_rows.append(rows[i])
    golf = [i for i,(row,_) in enumerate(rows) if row["identity"]["id"] == "Q97212081"]
    assert len(golf) == 1
    i = golf[0]
    row, _ = rows[i]
    rows[i] = (row, ALIAS.name)
    new_rows.append(rows[i])
    brante = [i for i,(row,_) in enumerate(rows) if row["identity"]["id"] == "Q110740273"]
    assert len(brante) == 1
    i = brante[0]
    row, _ = rows[i]
    rows[i] = (row, CYRILLIC.name)
    assert len(rows) == 172 and sum(len(row["stores"]) for row, _ in rows) == 237
    server = ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(work)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    hosted = os.environ.get("PLAYMANCER_HOSTED_URL")
    expected_sha = os.environ.get("PLAYMANCER_EXPECTED_SHA")
    if hosted or expected_sha:
        validate_hosted_identity(hosted, expected_sha)
    url = hosted.rstrip("/") + "/" if hosted else f"http://127.0.0.1:{server.server_port}/site/"
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for width,height in ((390,844),(1280,800)):
                context = browser.new_context(viewport={"width":width,"height":height})
                page = context.new_page()
                errors, external = [], []
                page.on("pageerror",lambda e: errors.append(str(e)))
                page.on("request",lambda r: external.append(r.url) if not r.url.startswith(url) else None)
                historical_page = context.new_page()
                historical_url = f"http://127.0.0.1:{server.server_port}/historical/"
                assert historical_page.goto(historical_url).ok
                historical_page.locator("#intro-sample").click()
                old_hash = historical_page.evaluate("location.hash")
                old_weights = historical_page.locator('#seeds input[type="range"]').evaluate_all("(nodes)=>nodes.map(n=>[n.id,n.value])")
                assert old_hash.startswith("#basket=") and len(old_weights) == 2
                # The rejection is a fresh document request, not a fragment transition.
                rejected = page.goto(url + old_hash)
                assert rejected is not None and rejected.ok
                if hosted:
                    assert page.locator('meta[name="playmancer-revision"]').get_attribute("content") == expected_sha
                assert page.locator("#error").is_visible()
                assert "unavailable catalog" in page.locator("#error").inner_text().lower()
                assert page.locator("#seeds > li").count() == 0
                assert page.evaluate("location.hash") == old_hash
                # Opening the same URL fragment on the original tab can return None.
                # Use a fresh tab in the same origin/context to exercise a real shared entry.
                historical_page.close()
                historical_page = context.new_page()
                restored = historical_page.goto(historical_url + old_hash)
                assert restored is not None and restored.ok
                assert historical_page.locator("#error").is_hidden()
                assert historical_page.evaluate("location.hash") == old_hash
                assert historical_page.locator('#seeds input[type="range"]').evaluate_all("(nodes)=>nodes.map(n=>[n.id,n.value])") == old_weights
                if count > 250 and previous <= 250:
                    historical_page.locator("#intro-bridge").click()
                    endpoints = historical_page.locator("#bridge-start option").evaluate_all("(nodes)=>nodes.map(n=>n.value).filter(Boolean)")
                    assert len(endpoints) >= 2
                    historical_page.locator("#bridge-start").select_option(endpoints[0])
                    historical_page.locator("#bridge-end").select_option(endpoints[1])
                    historical_page.locator("#bridge-threshold").select_option("0.05")
                    historical_page.wait_for_function("document.querySelector('#bridge-steps').getAttribute('aria-busy') !== 'true'")
                    assert historical_page.locator("#bridge-steps li").count() > 0
                    assert "comparable evidence" in historical_page.locator("#bridge-steps").inner_text().lower()
                historical_page.close()
                # Start the candidate journey from a fresh document as well, retaining
                # the error/request observations collected during the rejected replay.
                page.close()
                page = context.new_page()
                page.on("pageerror",lambda e: errors.append(str(e)))
                page.on("request",lambda r: external.append(r.url) if not r.url.startswith(url) else None)
                assert page.goto(url).ok
                if hosted:
                    assert page.locator('meta[name="playmancer-revision"]').get_attribute("content") == expected_sha
                assert page.evaluate("location.hash") == ""
                assert page.locator('meta[name="playmancer-catalog"]').get_attribute("content") == catalog_id
                assert page.locator("#observation-explorer-entry").get_attribute("data-observation-evidence") == evidence_id
                explore = context.new_page()
                assert explore.goto(url + "observations.html").ok
                if hosted:
                    assert explore.locator('meta[name="playmancer-revision"]').get_attribute("content") == expected_sha
                assert explore.locator('meta[name="playmancer-observations"]').get_attribute("content") == evidence_id
                # The real explorer switches to bounded pages above 64 profiles.
                expected_ids = {game["id"] for game in json.loads(snapshot.read_text())["games"]}
                assert len(expected_ids) == count
                prev = explore.locator("#observation-prev")
                nxt = explore.locator("#observation-next")
                pages = []
                page_sizes = [min(24, len(expected_ids) - start) for start in range(0, len(expected_ids), 24)]
                for index, size in enumerate(page_sizes):
                    ids = explore.locator(".game-card").evaluate_all("(cards)=>cards.map(c=>c.dataset.gameId)")
                    assert len(ids) == size and len(set(ids)) == size, (width, index, ids)
                    assert prev.is_disabled() == (index == 0)
                    assert nxt.is_disabled() == (index == len(page_sizes) - 1)
                    assert f"Showing {index * 24 + 1}–{index * 24 + size}" in explore.locator("#search-status").inner_text()
                    pages.append(ids)
                    if index < len(page_sizes) - 1:
                        nxt.focus()
                        nxt.press("Enter")
                flattened = [game_id for batch in pages for game_id in batch]
                assert len(set(flattened)) == count and set(flattened) == expected_ids
                for index in range(len(page_sizes) - 2, -1, -1):
                    prev.focus()
                    prev.press("Enter")
                    assert explore.locator(".game-card").evaluate_all("(cards)=>cards.map(c=>c.dataset.gameId)") == pages[index]
                assert prev.is_disabled() and nxt.is_enabled()
                for side in ("left", "right"):
                    assert explore.locator(f"#{side}-filter").is_visible()
                    assert explore.locator(f"#{side} option").count() <= 25
                explore.locator("#query").fill("Cozy Grove")
                assert set(explore.locator(".game-card").evaluate_all("(cards)=>cards.map(c=>c.dataset.gameId)")) == {"wikidata:q106315921", "wikidata:q142316257"}
                explore.locator("#query").fill("Reus")
                assert set(explore.locator(".game-card").evaluate_all("(cards)=>cards.map(c=>c.dataset.gameId)")) == {"wikidata:q16672675", "wikidata:q118370017"}
                explore.locator("#query").fill("Hand of Fate")
                assert set(explore.locator(".game-card").evaluate_all("(cards)=>cards.map(c=>c.dataset.gameId)")) == {"wikidata:q19824691", "wikidata:q30894439"}
                explore.locator("#query").fill("Reigns")
                assert set(explore.locator(".game-card").evaluate_all("(cards)=>cards.map(c=>c.dataset.gameId)")) == {"wikidata:q28045408", "wikidata:q54958457", "wikidata:q60743421"}
                explore.locator("#query").fill("Frog Detective")
                assert set(explore.locator(".game-card").evaluate_all("(cards)=>cards.map(c=>c.dataset.gameId)")) == {"wikidata:q66759545", "wikidata:q85762191", "wikidata:q114798749"}
                for row, _ in new_rows + [(row, receipt) for row, receipt in rows if row["identity"]["id"] in ("Q16267631", "Q23759338", "Q279744", "Q677869", "Q901362", "Q39059386", "Q2666353", "Q108433275", "Q142316257", "Q133425215", "Q16539492", "Q60616813", "Q258530")]:
                    explore.locator("#query").fill(row["name"])
                    cards = explore.locator(".game-card")
                    if row["name"] == "Half-Life":
                        assert set(cards.evaluate_all("(cards)=>cards.map(c=>c.dataset.gameId)")) == {"wikidata:q279744", "wikidata:q193581"}
                        explore.locator("#query").fill("wikidata:q279744")
                    if row["name"] == "Knights of Honor":
                        assert set(cards.evaluate_all("(cards)=>cards.map(c=>c.dataset.gameId)")) == {"wikidata:q258530", "wikidata:q122383997"}
                        explore.locator("#query").fill("wikidata:q258530")
                    if row["name"] == "Democracy 3":
                        assert set(cards.evaluate_all("(cards)=>cards.map(c=>c.dataset.gameId)")) == {"wikidata:q16539492", "wikidata:q60616813"}
                        explore.locator("#query").fill("wikidata:q16539492")
                    if row["name"] == "Lake":
                        assert set(cards.evaluate_all("(cards)=>cards.map(c=>c.dataset.gameId)")) == {"wikidata:q108433275", "wikidata:q120914665"}
                        explore.locator("#query").fill("wikidata:q108433275")
                    if row["name"] == "Mount & Blade":
                        assert set(cards.evaluate_all("(cards)=>cards.map(c=>c.dataset.gameId)")) == {"wikidata:q901362", "wikidata:q18361009", "wikidata:q2666353"}
                        explore.locator("#query").fill("wikidata:q901362")
                    if row["identity"]["id"] == "Q2666353":
                        assert cards.count() == 1 and cards.first.get_attribute("data-game-id") == "wikidata:q2666353"
                        explore.locator("#query").fill("wikidata:q2666353")
                        assert cards.count() == 1 and cards.first.get_attribute("data-game-id") == "wikidata:q2666353"
                    if row["name"] == "Crusader Kings II":
                        assert set(cards.evaluate_all("(cards)=>cards.map(c=>c.dataset.gameId)")) == {"wikidata:q677869", "wikidata:q71701894"}
                        explore.locator("#query").fill("wikidata:q677869")
                    card = explore.locator(".game-card")
                    assert card.count() == 1 and row["name"] in card.inner_text()
                    if row["identity"]["provider"] == "github":
                        assert card.first.get_attribute("data-game-id") == "github:" + row["identity"]["id"].replace("/", ".")
                    assert card.locator(".fact-list a").count() == 0
                explore.locator("#query").fill("")
                explore.locator("#left-filter").fill("wikidata:q16972008")
                explore.locator("#left").select_option("wikidata:q16972008")
                explore.locator("#right-filter").fill("wikidata:q21775720")
                explore.locator("#right").select_option("wikidata:q21775720")
                assert explore.locator("#left").input_value() == "wikidata:q16972008"
                assert explore.locator("#right").input_value() == "wikidata:q21775720"
                explore.locator("#right-filter").fill("")
                assert explore.locator("#right").input_value() == "wikidata:q21775720"
                assert explore.locator("#right option").count() <= 26
                explore.locator("#query").fill("Emily is Away")
                explore.locator('.game-card[data-game-id="wikidata:q21775720"]').get_by_role("button", name="Compare Emily is Away on right").click()
                assert explore.locator("#right").input_value() == "wikidata:q21775720"
                assert "not a zero match" in explore.locator("#comparison").inner_text()
                explore.close()
                page.get_by_role("button",name="Try a sample",exact=True).click()
                original_hash = page.evaluate("location.hash")
                assert original_hash.startswith("#basket=")
                search = page.locator("#search")
                results = page.locator("#search-results > li")
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-11-27b.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-11-26.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-11-27.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-11-28.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-11-28b.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-11-28c.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-11-29.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-11-29b.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-11-29c.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-11-30a.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-12-01b.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-12-01c.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-12-01a.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-12-02a.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-12-02b.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-12-02c.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-12-03b.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-12-03a.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-12-03c.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-12-04.json") for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                for name in (BATCH.name, "reviewed-mixed-batch-221-2026-12-29.json", "reviewed-mixed-batch-220-2026-12-29.json", "reviewed-mixed-batch-218-2026-12-29.json", "reviewed-mixed-batch-216-2026-12-28.json", "reviewed-mixed-batch-214-2026-12-28.json", "reviewed-mixed-batch-213-2026-12-28.json", "reviewed-mixed-batch-212-2026-12-28.json", "reviewed-mixed-batch-210-2026-12-27.json", "reviewed-mixed-batch-209-2026-12-27.json", "reviewed-mixed-batch-208-2026-12-27.json", "reviewed-mixed-batch-207-2026-12-26.json", "reviewed-mixed-batch-206-2026-12-26.json", "reviewed-mixed-batch-204-2026-12-26.json", "reviewed-mixed-batch-203-2026-12-24.json", "reviewed-mixed-batch-201-2026-12-24.json", "reviewed-mixed-batch-200-2026-12-23.json", "reviewed-mixed-batch-198-2026-12-23.json", "reviewed-mixed-batch-196-2026-12-23.json", "reviewed-mixed-batch-195-2026-12-22.json", "reviewed-mixed-batch-194-2026-12-21.json", "reviewed-mixed-batch-192-2026-12-20.json", "reviewed-mixed-batch-191-2026-12-20.json", "reviewed-mixed-batch-190-2026-12-20.json", "reviewed-mixed-batch-189-2026-12-19.json", "reviewed-mixed-batch-187-2026-12-18.json", "reviewed-mixed-batch-186-2026-12-18.json", "reviewed-mixed-batch-185-2026-12-18.json", "reviewed-mixed-batch-183-2026-12-17.json", "reviewed-mixed-batch-182-2026-12-17.json", "reviewed-mixed-batch-181-2026-12-17.json", "reviewed-mixed-batch-178-2026-12-16.json", "reviewed-mixed-batch-177-2026-12-16.json", "reviewed-mixed-batch-175-2026-12-16.json", "reviewed-mixed-batch-174-2026-12-15.json", "reviewed-mixed-batch-171-2026-12-15.json", "reviewed-mixed-batch-168-2026-12-13.json", "reviewed-mixed-batch-166-2026-12-13.json", "reviewed-mixed-batch-162-2026-12-13.json", "reviewed-mixed-batch-161-2026-12-12.json", "reviewed-mixed-batch-159-2026-12-12.json", "reviewed-mixed-batch-158-2026-12-12.json", "reviewed-mixed-batch-157-2026-12-12.json", "reviewed-mixed-batch-156-2026-12-11.json", "reviewed-mixed-batch-155-2026-12-11.json", "reviewed-mixed-batch-152-2026-12-11.json", "reviewed-mixed-batch-151-2026-12-10.json", "reviewed-mixed-batch-150-2026-12-10.json", "reviewed-mixed-batch-148-2026-12-10.json", "reviewed-mixed-batch-146-2026-12-09.json", "reviewed-mixed-batch-144-2026-12-09.json", "reviewed-mixed-batch-142-2026-12-08.json", "reviewed-mixed-batch-140-2026-12-08.json", "reviewed-mixed-batch-138-2026-12-07.json", "reviewed-mixed-batch-137-2026-12-07.json", "reviewed-mixed-batch-135-2026-12-07.json", "reviewed-mixed-batch-134-2026-12-06.json", "reviewed-mixed-batch-133-2026-12-06.json", "reviewed-mixed-batch-131-2026-12-06.json", "reviewed-mixed-batch-129-2026-12-05.json", ALIAS.name, CYRILLIC.name, "reviewed-mixed-batch-127-2026-12-05.json", "reviewed-mixed-batch-125-2026-12-04.json", "reviewed-mixed-batch-122-2026-12-04.json", ENRICHMENT.name):
                    assert any(h.endswith("/examples/" + name) for h in page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))
                search.fill("Frog Detective")
                assert results.count() == 3
                for name in ("Frog Detective 1: The Haunted Island", "Frog Detective 2: The Case of the Invisible Wizard", "Frog Detective 3: Corruption at Cowboy County"):
                    assert results.get_by_role("button", name="Add "+name, exact=True).count() == 1
                assert page.evaluate("location.hash") == original_hash
                for row, receipt_name in rows:
                    aliases = ["Golf Club: Wasteland", "WASTELAND"] if row["identity"]["id"] == "Q97212081" else []
                    if row["identity"]["id"] == "Q110740273":
                        aliases = ["Жизнь и страдания господина Бранте", "ГОСПОДИНА БРАНТЕ"]
                    if row["identity"]["id"] == "Q6392377":
                        aliases = ["Kentucky Route Zero: PC Edition", "PC Edition"]
                    if row["identity"]["id"] == "Q107010339":
                        aliases = ["Vagrus: The Riven Realms", "VAGRUS"]
                    if row["identity"]["id"] in ("Q66759545", "Q85762191", "Q114798749", "Q39059386", "Q2666353", "Q580794", "Q839088", "Q60616813", "Q214142", "Q2377", "Q122383997", "Q2374", "Q63463133", "Q63464105", "Q55154676", "Q114858023"):
                        aliases = [alias["name"] for alias in row["reviewedAliases"]]
                    for query in [row["name"], *aliases] + [s["url"] for s in row["stores"]]:
                        search.fill(query)
                        if query == "Half-Life":
                            assert results.count() == 2
                            for title in ("Half-Life", "Half-Life 2"):
                                assert results.get_by_role("button", name="Add "+title, exact=True).count() == 1
                            search.press("Enter")
                            assert page.evaluate("location.hash") == original_hash
                            assert results.locator("button:focus").count() == 1
                        elif query == "Knights of Honor":
                            assert results.count() == 2
                            for title in ("Knights of Honor", "Knights of Honor II: Sovereign"):
                                assert results.get_by_role("button", name="Add "+title, exact=True).count() == 1
                            search.press("Enter")
                            assert page.evaluate("location.hash") == original_hash
                            assert results.locator("button:focus").count() == 1
                        elif query == "Democracy 3":
                            assert results.count() == 2
                            for title in ("Democracy 3", "Democracy 3: Africa"):
                                assert results.get_by_role("button", name="Add "+title, exact=True).count() == 1
                            search.press("Enter")
                            assert page.evaluate("location.hash") == original_hash
                            assert results.locator("button:focus").count() == 1
                        elif query == "Lake":
                            assert results.count() == 2
                            for title in ("Lake", "Lakeburg Legacies"):
                                assert results.get_by_role("button", name="Add "+title, exact=True).count() == 1
                            search.press("Enter")
                            assert page.evaluate("location.hash") == original_hash
                            assert results.locator("button:focus").count() == 1
                        elif query == "Cozy Grove":
                            assert results.count() == 2
                            for title in ("Cozy Grove", "Cozy Grove: Camp Spirit"):
                                assert results.get_by_role("button", name="Add "+title, exact=True).count() == 1
                            search.press("Enter")
                            assert page.evaluate("location.hash") == original_hash
                            assert results.locator("button:focus").count() == 1
                        elif query == "Mount & Blade":
                            assert results.count() == 3
                            for title in ("Mount & Blade", "Mount & Blade II: Bannerlord", "Mount & Blade: Warband"):
                                assert results.get_by_role("button", name="Add "+title, exact=True).count() == 1
                            search.press("Enter")
                            assert page.evaluate("location.hash") == original_hash
                            assert results.locator("button:focus").count() == 1
                        elif query == "Crusader Kings II":
                            assert results.count() == 2
                            for title in ("Crusader Kings II", "Crusader Kings III"):
                                assert results.get_by_role("button", name="Add "+title, exact=True).count() == 1
                            search.press("Enter")
                            assert page.evaluate("location.hash") == original_hash
                            assert results.locator("button:focus").count() == 1
                        elif query == "Hand of Fate":
                            assert results.count() == 2
                            for title in ("Hand of Fate", "Hand of Fate 2"):
                                assert results.get_by_role("button", name="Add "+title, exact=True).count() == 1
                            search.press("Enter")
                            assert page.evaluate("location.hash") == original_hash
                            assert results.locator("button:focus").count() == 1
                        elif query == "Reus":
                            assert results.count() == 2
                            for title in ("Reus", "Reus 2"):
                                assert results.get_by_role("button", name="Add "+title, exact=True).count() == 1
                            search.press("Enter")
                            assert page.evaluate("location.hash") == original_hash
                            assert results.locator("button:focus").count() == 1
                        elif query == "Reigns":
                            assert results.count() == 3
                            for name in ("Reigns", "Reigns: Her Majesty", "Reigns: Game of Thrones"):
                                assert results.get_by_role("button", name="Add "+name, exact=True).count() == 1
                            search.press("Enter")
                            assert page.evaluate("location.hash") == original_hash
                            assert results.locator("button:focus").count() == 1
                        else:
                            assert results.count() == 1,(width,query,results.count())
                        button = results.get_by_role("button",name="Add "+row["name"],exact=True)
                        assert button.count() == 1
                        result_row = results.filter(has=page.get_by_role("button", name="Add "+row["name"], exact=True))
                        assert set(result_row.locator(".storefront-links a").evaluate_all("(nodes)=>nodes.map(n=>n.href)")) == {s["url"] for s in row["stores"]}
                    for store in row["stores"]:
                        selector = page.locator("#store-filter")
                        if not selector.is_visible():
                            page.locator("#intro-browse").click()
                        selector.select_option(store["store"])
                        search.fill(store["url"])
                        assert results.count() == 1
                        assert results.get_by_role("button",name="Add "+row["name"],exact=True).count() == 1
                        selector.select_option("all")
                        assert page.evaluate("location.hash") == original_hash
                    search.fill(row["stores"][0]["url"] if row["name"] in ("Half-Life", "Knights of Honor", "Mount & Blade", "Reigns", "Crusader Kings II", "Hand of Fate", "Reus", "Lake", "Cozy Grove", "Democracy 3") else row["name"])
                    search.press("Enter")
                    favorite = page.locator("#seeds > li").filter(has=page.locator(".seed-name",has_text=row["name"]))
                    favorite.locator(".seed-options > summary").click()
                    evidence = favorite.locator(".basket-evidence")
                    evidence.locator("summary").click()
                    assert "no reviewed genre source" in evidence.inner_text()
                    assert "Catalog mechanics: unknown. Co-op: unknown." in evidence.inner_text()
                    assert "No separately reviewed gameplay facts" in evidence.inner_text()
                    links = evidence.locator("a").evaluate_all("(nodes)=>nodes.map(n=>n.href)")
                    assert row["identity"]["reference"] in links and row["releaseEvidence"] in links
                    assert any(h.endswith("/examples/" + receipt_name) for h in links)
                    if row["identity"]["id"] == "Q97212081":
                        assert any(h.endswith("/examples/reviewed-mixed-batch-125-2026-12-04.json") for h in links)
                    if row["identity"]["id"] == "Q110740273":
                        assert any(h.endswith("/examples/reviewed-mixed-batch-2026-11-28c.json") for h in links)
                    if row["identity"]["provider"] == "github":
                        assert not any("wikidata.org/wiki/" in h for h in links)
                    assert not any(h.endswith("/docs/STOREFRONTS.md") for h in links)
                    favorite.get_by_role("button",name="Remove "+row["name"],exact=True).click()
                    assert page.evaluate("location.hash") == original_hash
                search.fill("Golf Club: Wasteland")
                search.press("Enter")
                assert "Golf Club Nostalgia" in page.locator("#seeds").inner_text()
                share = page.evaluate("location.hash")
                assert share != original_hash
                page.reload()
                if hosted:
                    assert page.locator('meta[name="playmancer-revision"]').get_attribute("content") == expected_sha
                assert "Golf Club Nostalgia" in page.locator("#seeds").inner_text()
                assert page.evaluate("location.hash") == share
                # Return to the original sample before replaying the new entrants (four favorites total).
                page.get_by_role("button",name="Try a sample",exact=True).click()
                assert page.evaluate("location.hash") == original_hash
                # Round-trip the newly admitted canonical identity through their exact titles.
                for row, _ in new_rows[:2]:
                    search.fill(row["stores"][0]["url"] if row["name"] in ("Half-Life", "Knights of Honor", "Crusader Kings II", "Lake", "Democracy 3") else row["name"])
                    search.press("Enter")
                new_share = page.evaluate("location.hash")
                assert new_share != original_hash
                weights = page.locator('#seeds input[type="range"]').evaluate_all("(nodes)=>nodes.map(n=>[n.id,n.value])")
                assert len(weights) == 4
                page.reload()
                assert page.evaluate("location.hash") == new_share
                assert page.locator("#error").is_hidden()
                assert page.locator('#seeds input[type="range"]').evaluate_all("(nodes)=>nodes.map(n=>[n.id,n.value])") == weights
                for row, _ in new_rows[:2]:
                    assert row["name"] in page.locator("#seeds .seed-name").all_text_contents()
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                if check_additions is not None:
                    check_additions(page)
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                    if hosted:
                        assert page.locator('meta[name="playmancer-revision"]').get_attribute("content") == expected_sha
                assert not errors and not external,(errors,external)
                page.screenshot(path=str(ARTIFACTS / f"mixed-{count}-{width}.png"),full_page=True)
                context.close()
                print(f"{count}-profile {'HOSTED' if hosted else 'LOCAL_HTTP'} bound release: 237 exact store URLs, title, scope, evidence and replay PASS at {width}px")
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(prefix="playmancer-next-mixed-") as directory:
        exercise_release(Path(directory), count=223, previous=221,
                         catalog_id="multi-store-identity-candidate-223-2026-12-30",
                         evidence_id="fe73ec2c6fa63d156e82f0ba5b4f1d5c73681d3d")
