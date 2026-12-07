"""Compare exact pre-redesign and current real builds with identical share inputs."""
import json
import os
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / ".test-artifacts"
OUT.mkdir(exist_ok=True)
BASE = os.environ.get("PLAYMANCER_GEOMETRY_BASE", "a303d1379fee10c79e165fcdd2ce4438dd185677")
LABEL = os.environ.get("PLAYMANCER_GEOMETRY_LABEL", "compact-basket")
CURRENT = os.environ.get("GITHUB_SHA", os.environ.get("PLAYMANCER_REVISION", "unpublished"))
servers = []
report = []

def serve(path):
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(path)))
    Thread(target=server.serve_forever, daemon=True).start()
    servers.append(server)
    return f"http://127.0.0.1:{server.server_port}/"

def geometry(page, name):
    page.wait_for_function("document.querySelector('#results > li')")
    result = page.evaluate("""() => {
        const card = document.querySelector('#results > li');
        const rect = card.getBoundingClientRect();
        const action = card.querySelector('.storefront-links a, .explanation summary');
        return {cardY: rect.top + scrollY, cardScroll: Math.max(0, rect.top - innerHeight + 1),
                actionY: action ? action.getBoundingClientRect().top + scrollY : null,
                actionBottom: action ? action.getBoundingClientRect().bottom + scrollY : null,
                titleY: card.querySelector('h3').getBoundingClientRect().top + scrollY,
                scrollY, overflow: document.documentElement.scrollWidth - innerWidth,
                ids: [...document.querySelectorAll('#results > li')].map(n => n.dataset.gameId),
                favorites: [...document.querySelectorAll('#seeds .seed-name')].map(n => n.textContent),
                hash: location.hash};
    }""")
    page.screenshot(path=str(OUT / f"{LABEL}-{name}.png"), animations="disabled")
    page.locator("#results > li").first.scroll_into_view_if_needed()
    page.screenshot(path=str(OUT / f"{LABEL}-{name}-result.png"), animations="disabled")
    return result


def verify_share_focus(ctx, url):
    # Exercise the actual player with deterministic clipboard completion, not a
    # timing sleep or a mocked share handler.
    for scenario in ("manual", "late-rejection", "success", "stale"):
        page = ctx.new_page()
        try:
            page.add_init_script("""Object.defineProperty(navigator, 'clipboard', {
                value: {writeText: () => new Promise((resolve, reject) => {
                    window.finishCopy = ok => ok ? resolve() : reject(new Error('test rejection'));
                })}
            });""")
            page.goto(url)
            page.wait_for_function("document.querySelectorAll('#seeds > li').length === 2")
            page.locator("#share").click()
            page.wait_for_function("typeof window.finishCopy === 'function'")
            link = page.locator("#share-link").input_value()
            assert link.startswith(url + "#basket=")
            if scenario != "manual":
                page.locator("#search").focus()
            if scenario == "stale":
                page.keyboard.type("Inscryption")
                page.get_by_role("button", name="Add Inscryption", exact=True).click()
                assert page.locator("#seeds > li").count() == 3
                assert not page.locator("#share-box").is_visible()
            focus = page.evaluate("document.activeElement.id")
            page.evaluate("async ok => { window.finishCopy(ok); await Promise.resolve(); }", scenario == "success")
            if scenario == "stale":
                assert page.locator("#share-status").inner_text() == ""
                assert page.locator("#share-link").input_value() == ""
                assert page.evaluate("document.activeElement.id") == focus
                continue
            page.wait_for_function("document.querySelector('#share-status').textContent.length > 0")
            assert page.locator("#share-link").input_value() == link
            if scenario == "manual":
                assert page.evaluate("document.activeElement.id") == "share-link"
                assert page.locator("#share-link").evaluate("n => n.selectionStart === 0 && n.selectionEnd === n.value.length")
                assert "manually" in page.locator("#share-status").inner_text()
            else:
                assert page.evaluate("document.activeElement.id") == "search"
                assert ("copied" if scenario == "success" else "manually") in page.locator("#share-status").inner_text()
                page.keyboard.type("Inscryption")
                assert page.locator("#search").input_value() == "Inscryption"
                page.get_by_role("button", name="Add Inscryption", exact=True).click()
                assert page.locator("#seeds > li").count() == 3
        finally:
            page.close()


try:
    before, after = serve(Path(sys.argv[1]).resolve()), serve(Path(os.environ.get("PLAYMANCER_GEOMETRY_SITE", str(ROOT / "_site"))).resolve())
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        for width in (320, 390, 1280):
            ctx = browser.new_context(viewport={"width": width, "height": 844}, reduced_motion="reduce")
            builder = ctx.new_page()
            builder.goto(before)
            builder.wait_for_function("document.querySelectorAll('#seeds > li').length === 2")
            # Capture a versioned two-game basket, then add the same three real games.
            builder.locator("#share").click()
            two = builder.locator("#share-link").input_value().split("#", 1)[1]
            # Historical Share can move focus asynchronously on clipboard failure.
            # Finish the actual copy attempt before using the historical search.
            builder.wait_for_function("document.querySelector('#share-status').textContent.length > 0")
            for title in ("Inscryption", "Dwarf Fortress", "FTL: Faster Than Light"):
                try:
                    builder.locator("#search").fill(title)
                    builder.get_by_role("button", name=f"Add {title}", exact=True).click()
                except Exception:
                    print("Historical basket search diagnostic:", builder.evaluate("""() => ({
                        active: document.activeElement?.id,
                        query: document.querySelector('#search').value,
                        store: document.querySelector('#store-filter').value,
                        shareStatus: document.querySelector('#share-status').textContent,
                        addButtons: [...document.querySelectorAll('button')].map(n => n.textContent).filter(t => t.trim() === 'Add').length,
                        results: [...document.querySelectorAll('button[aria-label^="Add "]')].map(n => n.getAttribute('aria-label'))
                    })"""))
                    builder.screenshot(path=str(OUT / f"{LABEL}-{width}-historical-search-failure.png"), animations="disabled")
                    raise
            five = builder.evaluate("location.hash.slice(1)")
            for count, fragment in ((2, two), (5, five)):
                records = []
                for label, url, sha in (("before", before, BASE), ("after", after, CURRENT)):
                    page = ctx.new_page()
                    page.goto(url + "#" + fragment)
                    assert page.locator('meta[name="playmancer-revision"]').get_attribute("content") == sha
                    page.wait_for_function("(count) => document.querySelectorAll('#seeds > li').length === count", arg=count)
                    if label == "after":
                        assert page.locator("#seeds .seed-options").count() == count
                        assert all(page.locator("#seeds .seed-options").evaluate_all("nodes => nodes.map(n => !n.open)"))
                        if LABEL == "quick-path":
                            assert not page.locator("#active-ranking-filters").is_visible()
                            assert page.locator("#player-tools #basket-fact-comparisons").count() == 1
                            assert page.locator("#basket-fact-comparisons summary").is_visible()
                    records.append(geometry(page, f"{width}-{count}-{label}"))
                    page.close()
                old, new = records
                report.append({"width": width, "count": count, "before": old, "after": new})
                assert old["favorites"] == new["favorites"] and old["ids"] == new["ids"]
                assert old["hash"] == new["hash"] and old["scrollY"] == new["scrollY"] == 0
                assert new["overflow"] <= 1
                if width <= 390:
                    minimum = 50 if LABEL in ("quick-path", "first-screen", "mobile-favorites") else 100
                    assert new["cardY"] < old["cardY"] - minimum, report[-1]
                    if LABEL in ("quick-path", "first-screen", "mobile-favorites"):
                        assert new["actionY"] < old["actionY"] - minimum, report[-1]
                    assert new["cardScroll"] <= old["cardScroll"], report[-1]
                if LABEL == "mobile-favorites":
                    if width == 390:
                        assert 0 <= new["titleY"] < 844 and new["actionBottom"] <= 844, report[-1]
                    if width == 1280:
                        assert abs(new["cardY"] - old["cardY"]) <= 1, report[-1]
                        assert abs(new["actionY"] - old["actionY"]) <= 1, report[-1]
            if LABEL in ("first-screen", "mobile-favorites"):
                # Unmodified default entry: capture actual first card/title/action
                # without focusing or scrolling anything before the measurement.
                defaults = []
                for label, url, sha in (("before", before, BASE), ("after", after, CURRENT)):
                    probe = ctx.new_page()
                    probe.goto(url)
                    assert probe.locator('meta[name="playmancer-revision"]').get_attribute("content") == sha
                    probe.wait_for_function("document.querySelectorAll('#seeds > li').length === 2")
                    defaults.append(geometry(probe, f"{width}-default-{label}"))
                    probe.close()
                old, new = defaults
                report.append({"width": width, "count": "default", "before": old, "after": new})
                assert old["favorites"] == new["favorites"] and old["ids"] == new["ids"]
                assert old["hash"] == new["hash"] and old["scrollY"] == new["scrollY"] == 0
                assert new["overflow"] <= 1
                if width <= 390:
                    assert new["cardY"] < old["cardY"] - 50, report[-1]
                    assert new["actionY"] < old["actionY"] - 50, report[-1]
                if LABEL == "mobile-favorites":
                    if width == 390:
                        assert 0 <= new["titleY"] < 844 and new["actionBottom"] <= 844, report[-1]
                    if width == 1280:
                        assert abs(new["cardY"] - old["cardY"]) <= 1, report[-1]
                        assert abs(new["actionY"] - old["actionY"]) <= 1, report[-1]
                    if width <= 390:
                        probe = ctx.new_page()
                        probe.goto(after + "#" + five)
                        probe.wait_for_function("document.querySelectorAll('#seeds > li').length === 5")
                        original = probe.evaluate("location.hash")
                        edit = probe.locator("#mobile-favorites")
                        assert "5 / 5 games" in edit.inner_text()
                        edit.focus()
                        edit.press("Enter")
                        assert probe.evaluate("document.activeElement.id") == "basket-title"
                        options = probe.locator("#seeds .seed-options > summary").first
                        options.focus()
                        options.press("Enter")
                        weight = probe.locator("#seeds input[type=range]").first
                        assert weight.is_visible()
                        old_weight = int(weight.input_value())
                        weight.focus()
                        weight.press("ArrowRight")
                        assert int(weight.input_value()) == old_weight + 1
                        weight.press("ArrowLeft")
                        assert probe.evaluate("location.hash") == original
                        back = probe.locator("#basket-editor-return")
                        back.focus()
                        back.press("Enter")
                        assert probe.evaluate("document.activeElement.id") == "recommendations"
                        assert probe.evaluate("location.hash") == original
                        # A focused native weight control remains the same node when
                        # the responsive editor moves between desktop and mobile.
                        weight.focus()
                        probe.set_viewport_size({"width": 1280, "height": 844})
                        probe.wait_for_function("document.querySelector('#mobile-favorites').hidden")
                        assert weight.evaluate("n => n === document.activeElement")
                        probe.set_viewport_size({"width": width, "height": 844})
                        probe.wait_for_function("!document.querySelector('#mobile-favorites').hidden")
                        assert weight.evaluate("n => n === document.activeElement")
                        assert probe.evaluate("location.hash") == original
                        probe.locator("#clear").click()
                        empty = probe.evaluate("location.hash")
                        probe.close()
                        probe = ctx.new_page()
                        probe.goto(after + empty)
                        edit = probe.locator("#mobile-favorites")
                        probe.wait_for_function("document.querySelector('#mobile-favorites').textContent.includes('0 / 5')")
                        assert probe.locator("#results > li").count() == 0
                        assert probe.locator("#empty").is_visible()
                        assert probe.evaluate("scrollY") == 0
                        assert probe.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
                        probe.screenshot(path=str(OUT / f"{LABEL}-{width}-empty.png"), animations="disabled")
                        edit.focus()
                        edit.press("Enter")
                        assert probe.evaluate("document.activeElement.id") == "search"
                        assert probe.evaluate("location.hash") == empty
                        probe.locator("#search").fill("Stardew Valley")
                        probe.locator("#search").press("Enter")
                        assert probe.locator("#seeds > li").count() == 1
                        assert "1 / 5 games" in edit.inner_text()
                        probe.close()
            if LABEL == "quick-path":
                probe = ctx.new_page()
                probe.goto(after + "#" + two)
                probe.wait_for_function("document.querySelector('#results > li')")
                assert not probe.locator("#active-ranking-filters").is_visible()
                probe.select_option("#platform", "linux")
                probe.locator("#coop").check()
                fragment = probe.evaluate("location.hash")
                probe.close()
                probe = ctx.new_page()
                probe.goto(after + fragment)
                probe.wait_for_function("document.querySelector('#active-ranking-filters').textContent.includes('Co-op required')")
                summary = probe.locator("#active-ranking-filters")
                assert summary.is_visible() and "Linux required" in summary.inner_text()
                assert probe.locator("#platform").input_value() == "linux" and probe.locator("#coop").is_checked()
                assert probe.locator("#results > li").count() == 0
                assert probe.evaluate("location.hash") == fragment
                summary.focus()
                summary.press("Enter")
                assert probe.evaluate("document.activeElement.id") == "tools-title"
                assert probe.evaluate("location.hash") == fragment
                probe.select_option("#platform", "any")
                probe.locator("#coop").uncheck()
                assert not summary.is_visible()
                assert probe.locator("#results > li").count() > 0
                probe.close()
            if LABEL == "compact-basket":
                verify_share_focus(ctx, after)
                print(f"Controlled Share focus and stale-completion regression PASS at {width}px")
            ctx.close()
        browser.close()
finally:
    for server in servers:
        server.shutdown()
        server.server_close()
    (OUT / f"{LABEL}-geometry.json").write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(report, indent=2))
