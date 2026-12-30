"""Verify the complete Dreven Games itch.io catalog alongside the 223-game suite."""
from importlib import import_module
import json
from pathlib import Path
import tempfile
from urllib.parse import unquote

# Keep one copy of the cumulative 237-destination checks and the hosted SHA gate.
exercise_release = import_module("browser-mixed-223-acceptance").exercise_release
ITCH = {
    "Idle Fantasy Shop": "idle-fantasy-shop",
    "Shadow Runner": "shadow-runner",
    "Hunter Adventure": "hunter-adventure",
    "DevMatch": "devmatch",
    "Bellbloom": "bellbloom",
    "Rogue Snake": "rogue-snake",
    "Christmas Stampedeer": "christmas-stampedeer",
}
NEW = ("Rogue Snake", "Christmas Stampedeer")


def check_dreven(page):
    page.locator("#intro-empty").click()
    empty = page.url
    page.locator("#intro-browse").click()
    publisher = page.locator("#dreven-browse")
    assert publisher.inner_text() == "Browse Dreven Games (8)"
    publisher.click()
    results = page.locator("#search-results > li")
    assert results.count() == 8
    assert results.get_by_role("button", name="Add Circlanoid", exact=True).count() == 1
    selector = page.locator("#store-filter")
    selector.select_option("itch")
    assert results.count() == len(ITCH)
    for title in ITCH:
        assert results.get_by_role("button", name=f"Add {title}", exact=True).count() == 1
    search = page.locator("#search")
    for store in ("itch", "all"):
        selector.select_option(store)
        for title, slug in ITCH.items():
            url = f"https://drevengames.itch.io/{slug}"
            for query in (title, url):
                search.fill(query)
                assert results.count() == 1, (store, query)
                assert results.get_by_role("button", name=f"Add {title}", exact=True).count() == 1
                link = results.locator(f'.storefront-links a[href="{url}"]')
                assert link.count() == 1 and link.is_visible()
                assert link.get_attribute("target") == "_blank"
                assert {"noopener", "noreferrer"} <= set(link.get_attribute("rel").split())
                assert page.url == empty
    for title in NEW:
        search.fill(title)
        search.press("Enter")
    share = page.url
    state = json.loads(unquote(share.split("#basket=", 1)[1]))
    assert state["seeds"] == [{"id": f"dreven:{ITCH[title]}", "weight": 1} for title in NEW]
    assert page.reload().ok and page.url == share and page.locator("#error").is_hidden()
    assert page.locator("#seeds .seed-name").all_text_contents() == list(NEW)
    for title in NEW:
        favorite = page.locator("#seeds > li").filter(has=page.locator(".seed-name", has_text=title))
        favorite.locator(".seed-options > summary").click()
        url = f"https://drevengames.itch.io/{ITCH[title]}"
        assert favorite.locator(f'.storefront-links a[href="{url}"]').is_visible()
        evidence = favorite.locator(".basket-evidence")
        evidence.locator("summary").click()
        assert "publisher-authored tags" in evidence.inner_text()
        assert "No separately reviewed gameplay facts" in evidence.inner_text()
        assert evidence.locator('a[href$="/docs/REAL_EXPANSION_225.md"]').count() == 1
    assert page.url == share
    print(f"Dreven Games: all seven itch.io listings and both new favorites restored at {page.viewport_size['width']}px")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(prefix="playmancer-dreven-") as directory:
        exercise_release(Path(directory), count=225, previous=223,
                         catalog_id="multi-store-identity-candidate-225-2026-12-30",
                         evidence_id="560fe9536784616e3288b16af7dd768153d046fb",
                         check_additions=check_dreven)
