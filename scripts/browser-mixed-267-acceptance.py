"""267-game candidate: retain cumulative, Dreven and prior IncrementalDB checks; verify three new identities."""
from importlib import import_module
import json
from pathlib import Path
import tempfile
from urllib.parse import unquote

prior = import_module("browser-mixed-264-acceptance")
ROOT = Path(__file__).resolve().parents[1]
BATCH = ROOT / "examples/reviewed-mixed-batch-267-2027-01-02.json"
ROWS = json.loads(BATCH.read_text())["games"]


def check_additions(page):
    prior.check_additions(page)
    page.locator("#intro-empty").click()
    page.locator("#intro-browse").click()
    empty = page.url
    search = page.locator("#search")
    selector = page.locator("#store-filter")
    results = page.locator("#search-results > li")
    assert len(ROWS) == 3 and sum(len(r["stores"]) for r in ROWS) == 4
    for row in ROWS:
        name = row["name"]
        selector.select_option("all")
        search.fill(name)
        assert results.get_by_role("button", name="Add " + name, exact=True).count() == 1
        for store in row["stores"]:
            for scope in ("all", store["store"]):
                selector.select_option(scope)
                search.fill(store["url"])
                assert results.count() == 1, (name, scope, store)
                assert results.get_by_role("button", name="Add " + name, exact=True).count() == 1
                link = results.locator(".storefront-links a")
                assert set(link.evaluate_all("(nodes)=>nodes.map(n=>n.href)")) == {s["url"] for s in row["stores"]}
                target = results.locator('.storefront-links a[href="' + store["url"] + '"]')
                assert target.count() == 1 and target.is_visible()
                assert target.get_attribute("target") == "_blank"
                assert {"noopener", "noreferrer"} <= set(target.get_attribute("rel").split())
                assert page.url == empty
        selector.select_option("all")
        search.fill(row["stores"][0]["url"])
        search.press("Enter")
        favorite = page.locator("#seeds > li").filter(has=page.locator(".seed-name", has_text=name))
        favorite.locator(".seed-options > summary").click()
        evidence = favorite.locator(".basket-evidence")
        evidence.locator("summary").click()
        assert "no reviewed genre source" in evidence.inner_text()
        assert "Catalog mechanics: unknown. Co-op: unknown." in evidence.inner_text()
        assert "No separately reviewed gameplay facts" in evidence.inner_text()
        identity = evidence.get_by_role("link", name="Inspect IncrementalDB identity", exact=True)
        assert identity.get_attribute("href") == row["identity"]["reference"]
        urls = evidence.locator("a").evaluate_all("(nodes)=>nodes.map(n=>n.href)")
        assert row["releaseEvidence"] in urls
        assert any(u.endswith("/examples/" + BATCH.name) for u in urls)
        assert not any("wikidata.org/wiki/" in u or u.endswith("/docs/STOREFRONTS.md") for u in urls)
        favorite.get_by_role("button", name="Remove " + name, exact=True).click()
        assert page.url == empty
    selected = ROWS[:2]
    for row in selected:
        search.fill(row["stores"][0]["url"])
        search.press("Enter")
    share = page.url
    state = json.loads(unquote(share.split("#basket=", 1)[1]))
    assert state["seeds"] == [{"id": "incrementaldb:game." + r["identity"]["id"], "weight": 1} for r in selected]
    assert page.reload().ok and page.url == share and page.locator("#error").is_hidden()
    assert page.locator("#seeds .seed-name").all_text_contents() == [r["name"] for r in selected]
    print(f"267 candidate: three identities, four additional storefronts and basket replay at {page.viewport_size['width']}px")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(prefix="playmancer-incrementaldb-") as directory:
        import_module("browser-mixed-225-acceptance").exercise_release(Path(directory), count=267, previous=264,
                               catalog_id="multi-store-identity-candidate-267-2027-01-02", evidence_id="98b99794ad2e57b444ee8b05cc00dbf54a36f94f",
                               check_additions=check_additions)
