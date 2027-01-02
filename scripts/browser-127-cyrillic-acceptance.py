"""Exact immutable Cyrillic alias candidate: same game, stores and historical replay."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
from hosted_validation import validate_hosted_identity
import subprocess
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
NAME = "The Life and Suffering of Sir Brante"
ALIAS = "Жизнь и страдания господина Бранте"
STORES = {"steam": "https://store.steampowered.com/app/1272160",
          "googleplay": "https://play.google.com/store/apps/details?id=com.xp101.rpg.fearless.fantasy.game"}
CATALOG = "multi-store-identity-alias-enrichment-127-2026-12-05"
EVIDENCE = "3a2f36160255a27da7ab96f5bd4a82d2cc0926ff"
ARTIFACTS = ROOT / ".test-artifacts"
ARTIFACTS.mkdir(exist_ok=True)


def result_ids(page):
    return page.locator("#results > li").evaluate_all("(nodes)=>nodes.map(n=>n.dataset.gameId)")


def check_sample(page, count, prior):
    # Alias-only enrichment preserves order. In 225 a new simulation shares
    # the genre score and sorts between Bellbloom and Circlanoid by game ID.
    expected = prior.copy()
    if count >= 225:
        expected.insert(3, "dreven:christmas-stampedeer")
    compact = result_ids(page)
    assert compact == expected[:5], (count, compact, expected[:5])
    if count >= 225:
        page.locator("#results-view").click()
        expanded = result_ids(page)
        assert expanded == expected, (count, expanded, expected)
        page.locator("#results-view").click()
        assert result_ids(page) == compact
    return compact


def exercise(work, count, hosted, expected_sha):
    builds = [("prior", "--candidate-127")]
    if not hosted:
        builds.append(("candidate", "--candidate-127-cyrillic" if count == 127 else f"--candidate-{count}"))
    for folder, flag in builds:
        subprocess.run(["node", "scripts/build-release.mjs", str(work / folder), flag], cwd=ROOT, check=True)
        subprocess.run(["python3", "scripts/release-preflight.py", str(work / folder), flag], cwd=ROOT, check=True)
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(work)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    origin = f"http://127.0.0.1:{server.server_port}/"
    candidate_url = hosted.rstrip("/") + "/" if hosted else origin + "candidate/"
    assert count in (127, 129, 131, 133, 134, 135, 137, 138, 140, 142, 144, 146, 148, 150, 151, 152, 155, 156, 157, 158, 159, 161, 162, 166, 168, 171, 174, 175, 177, 178, 181, 182, 183, 185, 186, 187, 189, 190, 191, 192, 194, 195, 196, 198, 200, 201, 203, 204, 206, 207, 208, 209, 210, 212, 213, 214, 216, 218, 220, 221, 223, 225, 235, 241, 246, 249, 252, 256, 260, 264, 267)
    catalog_id = {129: "multi-store-identity-candidate-129-2026-12-05", 131: "multi-store-identity-candidate-131-2026-12-06", 133: "multi-store-identity-candidate-133-2026-12-06", 134: "multi-store-identity-candidate-134-2026-12-06", 135: "multi-store-identity-candidate-135-2026-12-07", 137: "multi-store-identity-candidate-137-2026-12-07", 138: "multi-store-identity-candidate-138-2026-12-07", 140: "multi-store-identity-candidate-140-2026-12-08", 142: "multi-store-identity-candidate-142-2026-12-08", 144: "multi-store-identity-candidate-144-2026-12-09", 146: "multi-store-identity-candidate-146-2026-12-09", 148: "multi-store-identity-candidate-148-2026-12-10", 150: "multi-store-identity-candidate-150-2026-12-10", 151: "multi-store-identity-candidate-151-2026-12-10", 152: "multi-store-identity-candidate-152-2026-12-11", 155: "multi-store-identity-candidate-155-2026-12-11", 156: "multi-store-identity-candidate-156-2026-12-11", 157: "multi-store-identity-candidate-157-2026-12-12", 158: "multi-store-identity-candidate-158-2026-12-12", 159: "multi-store-identity-candidate-159-2026-12-12", 161: "multi-store-identity-candidate-161-2026-12-12", 162: "multi-store-identity-candidate-162-2026-12-13", 166: "multi-store-identity-candidate-166-2026-12-13", 168: "multi-store-identity-candidate-168-2026-12-13", 171: "multi-store-identity-candidate-171-2026-12-15", 174: "multi-store-identity-candidate-174-2026-12-15", 175: "multi-store-identity-candidate-175-2026-12-16", 177: "multi-store-identity-candidate-177-2026-12-16", 178: "multi-store-identity-candidate-178-2026-12-16", 181: "multi-store-identity-candidate-181-2026-12-17", 182: "multi-store-identity-candidate-182-2026-12-17", 183: "multi-store-identity-candidate-183-2026-12-17", 185: "multi-store-identity-candidate-185-2026-12-18", 186: "multi-store-identity-candidate-186-2026-12-18", 187: "multi-store-identity-candidate-187-2026-12-18", 189: "multi-store-identity-candidate-189-2026-12-19", 190: "multi-store-identity-candidate-190-2026-12-20", 191: "multi-store-identity-candidate-191-2026-12-20", 192: "multi-store-identity-candidate-192-2026-12-20", 194: "multi-store-identity-candidate-194-2026-12-21", 195: "multi-store-identity-candidate-195-2026-12-22", 196: "multi-store-identity-candidate-196-2026-12-23", 198: "multi-store-identity-candidate-198-2026-12-23", 200: "multi-store-identity-candidate-200-2026-12-23", 201: "multi-store-identity-candidate-201-2026-12-24", 203: "multi-store-identity-candidate-203-2026-12-24", 204: "multi-store-identity-candidate-204-2026-12-26", 206: "multi-store-identity-candidate-206-2026-12-26", 207: "multi-store-identity-candidate-207-2026-12-26", 208: "multi-store-identity-candidate-208-2026-12-27", 209: "multi-store-identity-candidate-209-2026-12-27", 210: "multi-store-identity-candidate-210-2026-12-27", 212: "multi-store-identity-candidate-212-2026-12-28", 213: "multi-store-identity-candidate-213-2026-12-28", 214: "multi-store-identity-candidate-214-2026-12-28", 216: "multi-store-identity-candidate-216-2026-12-28", 218: "multi-store-identity-candidate-218-2026-12-29", 220: "multi-store-identity-candidate-220-2026-12-29", 221: "multi-store-identity-candidate-221-2026-12-29", 223: "multi-store-identity-candidate-223-2026-12-30", 225: "multi-store-identity-candidate-225-2026-12-30", 235: "multi-store-identity-candidate-235-2026-12-30", 241: "multi-store-identity-candidate-241-2026-12-31", 246: "multi-store-identity-candidate-246-2026-12-31", 249: "multi-store-identity-candidate-249-2026-12-31", 252: "multi-store-identity-candidate-252-2027-01-01", 256: "multi-store-identity-candidate-256-2027-01-01", 260: "multi-store-identity-candidate-260-2027-01-01", 264: "multi-store-identity-candidate-264-2027-01-02", 267: "multi-store-identity-candidate-267-2027-01-02"}.get(count, CATALOG)
    evidence_id = {129: "cea25e17de1cf5aff1e66182d124cfa5cbcd79d5", 131: "ccbc208f18d34bdc84eaedaf8b8ec711f9379f4b", 133: "a7b76b90efc020d2b6f5d3f9c828e2e88876d46d", 134: "90e0c6020e4fb3b47a576db93dd9780e2a84f521", 135: "3829f53d452ffcd9cb77615a5a610ad42de4e8e8", 137: "924fec5cb97b86a068f2cedc43907c57ca5cc705", 138: "897278eaac740b664243db0c1b877fe87d3da972", 140: "e6a20161cc7a842253cb57687242d8d9e014be9f", 142: "e4ce37848305bc24bb4ccddbe12084266d256a89", 144: "c6738ae391db49a81d29b4defd60ecc5c53669e6", 146: "9c9b048dd4256b8f6e11d12f9529730ec812fb2c", 148: "9d831ee75068d1b75f0f74bc9b93295cada10b8e", 150: "79d3b20bd50356095f878e162798df5ce41e9ba2", 151: "2073e20cb761335af33ac2b70a4c5a032f008c02", 152: "4028051c22e805c1d555ef7fbc2de044d5b79c45", 155: "326181e30a400b206d30b38ced09f35bcdc8c79b", 156: "3c3f933938ac1042f04642e086e397e1884154e9", 157: "a3a956ba8fe1c4234baa8f5e626a5033b0f46935", 158: "fc59cce70ebb291e07fcf605215f699fe9d03935", 159: "063e50eb52249038bc394d8b83d2c2f2ec6e6dfa", 161: "cfdf032cb6db0256b4ca6d9e760f486f430b1a9c", 162: "06e4ad071cc9f407d0599d5c21270cfedaa3d597", 166: "e2c601e0957845936f6e270a2a81f5bf6697ce12", 168: "91697e7e41a30fcc4b855ecb6c04bdfeadca1ff0", 171: "ff4852312eaf84e64bfa02799c39d536d03c5af8", 174: "1958ad306178ffdac19347caef8e99cd9c65ec80", 175: "b795f066e9de338906aa8a5c5c9258b23a12891b", 177: "5f4b3f2500e1d915cccf668268cea599c42bf8da", 178: "2f1f8d2bde1f58917dc2e477da5f4dc3821bbd73", 181: "db00f540235350187516d83b8d915776b6942c70", 182: "747bd428c161a1fcb69261245c13e3225a80ac38", 183: "800b27e2970a71fa2868b8d001f9bb4492a7048b", 185: "9489b93a74855553f8a66f164af8a4f0fadd2a1f", 186: "0a51420b0042fc749e24f3a93688db01a053d625", 187: "aede23166debb8af949631e68da234d1b6de5a81", 189: "a013ab3327835ba635d20f92d54f218104670eb8", 190: "8d0b57a1fd7b811d2e66e433ad6bc43ec1e4e54f", 191: "e141802ae500b9b0ee93f1a04ff0e5397cce9660", 192: "a3d16a3c137a4d0dd8f195d518fdfa400c3fde22", 194: "262739876d84324ec351b2e212a767de8ba92b02", 195: "6227805f99a1cf52bd13582fbb53e1959eea83e3", 196: "12b5f6dfe8ca9b8f9be6676973946bc8d31e678a", 198: "5dd42edbc1818dae0b5698f9fad86ef49282a5cd", 200: "99c44993f099998dd87dadc5816b246de2e31923", 201: "fe701dc678a198a1e3368fcc902b76fe149b4757", 203: "dbe22b2df01ea1dd452ccd9d02decde1d7d645b4", 204: "64a71032d80233681e635d2e8cb531b16fea6678", 206: "2ed8ca91c76d333d7b2a9770d7c9f1d1a5ea0c49", 207: "e80e5009b359b29ec1e3a283f753a185f4bca355", 208: "28ae7e750e618ff6c337e799384e4570291f9c7b", 209: "809db34d4359bf2768673d3ded8fca2781d2a241", 210: "91a38f83b392382f6404da91f97d88628c1935af", 212: "c8e653badb242264369ce5ec35a3cd60efaf2e56", 213: "9e9ea029c2dbdf8270abc1bef5264818d1ee0cfb", 214: "559c593b21ed2e922db3fe9b99b9e8448f7e2db4", 216: "1721e0d3227b0b243ed79b47947575ea3cb1d7f5", 218: "8173c3b310be0d67979f387a37a677a124c13a1e", 220: "c6a28ef9b5a3b1ac56c1159126933a53bd4a8553", 221: "70e27df0b552aec94d26c4acff18dc0ef2616f69", 223: "fe73ec2c6fa63d156e82f0ba5b4f1d5c73681d3d", 225: "560fe9536784616e3288b16af7dd768153d046fb", 235: "aef238e24dce84dc2313c108c056498fd26d84e0", 241: "5ab36b282e364329b255fcaf93aa19906167e803", 246: "12e8308506ad0643ec09f0619923a42d0f34b5c0", 249: "70c683bf5358cab046f4eacba6979bdf211a22ab", 252: "8a51aaab290b677879c9deebd0df660b2ebd0cf4", 256: "d492d5deaf674cc755fb51f2580bea431f8677b0", 260: "15603205c3673f0aa01fc97907a47a468615c9dc", 264: "5f4692c2a4757c928c6eb087fb4059ef411514b4", 267: "98b99794ad2e57b444ee8b05cc00dbf54a36f94f"}.get(count, EVIDENCE)
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for width, height in ((390,844), (1280,800)):
                context = browser.new_context(viewport={"width":width,"height":height})
                old = context.new_page()
                assert old.goto(origin + "prior/").ok
                old.locator("#intro-sample").click()
                old_hash = old.evaluate("location.hash")
                weights = old.locator('#seeds input[type="range"]').evaluate_all("(nodes)=>nodes.map(n=>[n.id,n.value])")
                ranking = result_ids(old)
                assert old_hash.startswith("#basket=") and len(weights)==2 and len(ranking)==5
                old.locator("#search").fill(ALIAS)
                assert old.locator("#search-results > li").count()==0
                errors, external = [], []
                def observe(page):
                    page.on("pageerror", lambda e: errors.append(str(e)))
                    page.on("request", lambda r: external.append(r.url) if not r.url.startswith(candidate_url) else None)
                page = context.new_page()
                observe(page)
                assert page.goto(candidate_url+old_hash).ok
                if hosted:
                    assert page.locator('meta[name="playmancer-revision"]').get_attribute("content")==expected_sha
                assert page.locator("#error").is_visible()
                assert "unavailable catalog" in page.locator("#error").inner_text().lower()
                assert page.locator("#seeds > li").count()==0 and page.evaluate("location.hash")==old_hash
                restored = context.new_page()
                assert restored.goto(origin+"prior/"+old_hash).ok
                assert restored.locator("#error").is_hidden()
                assert restored.evaluate("location.hash")==old_hash
                assert restored.locator('#seeds input[type="range"]').evaluate_all("(nodes)=>nodes.map(n=>[n.id,n.value])")==weights
                restored.close()
                old.close()
                page.close()
                page = context.new_page()
                observe(page)
                assert page.goto(candidate_url).ok
                if hosted:
                    assert page.locator('meta[name="playmancer-revision"]').get_attribute("content")==expected_sha
                assert page.locator('meta[name="playmancer-catalog"]').get_attribute("content")==catalog_id
                assert page.locator("#observation-explorer-entry").get_attribute("data-observation-evidence")==evidence_id
                page.locator("#intro-sample").click()
                original_hash=page.evaluate("location.hash")
                assert original_hash.startswith("#basket=") and original_hash!=old_hash
                sample = check_sample(page, count, ranking)
                search=page.locator("#search")
                results=page.locator("#search-results > li")
                for query in (NAME, ALIAS, ALIAS.upper(), "ГОСПОДИНА БРАНТЕ", *STORES.values()):
                    search.fill(query)
                    assert results.count()==1, (width,query,results.count())
                    assert results.get_by_role("button",name="Add "+NAME,exact=True).count()==1
                    assert set(results.locator(".storefront-links a").evaluate_all("(nodes)=>nodes.map(n=>n.href)"))==set(STORES.values())
                    assert page.evaluate("location.hash")==original_hash
                search.fill("https://store.steampowered.com/app/1460090")
                assert results.count()==0
                selector=page.locator("#store-filter")
                if not selector.is_visible():
                    page.locator("#intro-browse").click()
                for store, url in STORES.items():
                    selector.select_option(store)
                    for query in (ALIAS.upper(),url):
                        search.fill(query)
                        assert results.count()==1
                        assert results.get_by_role("button",name="Add "+NAME,exact=True).count()==1
                    assert page.evaluate("location.hash")==original_hash
                selector.select_option("all")
                search.fill(ALIAS)
                assert result_ids(page) == sample and page.evaluate("location.hash") == original_hash
                search.press("Enter")
                favorite=page.locator("#seeds > li").filter(has=page.locator(".seed-name",has_text=NAME))
                assert favorite.count()==1
                favorite.locator(".seed-options > summary").click()
                evidence=favorite.locator(".basket-evidence")
                evidence.locator("summary").click()
                links=evidence.locator("a").evaluate_all("(nodes)=>nodes.map(n=>n.href)")
                assert any(h.endswith("/examples/reviewed-alias-enrichment-127-cyrillic-2026-12-05.json") for h in links)
                assert any(h.endswith("/examples/reviewed-mixed-batch-2026-11-28c.json") for h in links)
                assert "https://www.wikidata.org/wiki/Q110740273" in links
                assert "https://corp.101xp.com/news/mobile-version" in links
                assert "Catalog mechanics: unknown. Co-op: unknown." in evidence.inner_text()
                footer=page.locator(".source-receipts a").evaluate_all("(nodes)=>nodes.map(n=>n.href)")
                assert any(h.endswith("/docs/REVIEWED_ALIAS_127_CYRILLIC.md") for h in footer)
                assert any(h.endswith("/examples/reviewed-alias-enrichment-127-cyrillic-2026-12-05.json") for h in footer)
                share=page.evaluate("location.hash")
                assert share!=original_hash
                page.reload()
                if hosted:
                    assert page.locator('meta[name="playmancer-revision"]').get_attribute("content")==expected_sha
                assert page.locator("#error").is_hidden()
                assert page.locator("#seeds > li").filter(has=page.locator(".seed-name",has_text=NAME)).count()==1
                assert page.evaluate("location.hash")==share
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                assert not errors and not external,(errors,external)
                page.screenshot(path=str(ARTIFACTS/f"cyrillic-{count}-{width}.png"),full_page=True)
                context.close()
                print(f"{count}-profile Cyrillic release {'HOSTED' if hosted else 'LOCAL_HTTP'}: exact/partial uppercase, both store scopes, provenance, ranking and replay PASS at {width}px")
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    hosted = os.environ.get("PLAYMANCER_HOSTED_URL")
    expected_sha = os.environ.get("PLAYMANCER_EXPECTED_SHA")
    if hosted or expected_sha:
        validate_hosted_identity(hosted, expected_sha)
    # Run the same successor journey in PRs so a catalog change cannot first
    # break the comparison on Pages. Keep the original alias-only pair too.
    counts = (int(os.environ.get("PLAYMANCER_EXPECTED_CATALOG_COUNT", "127")),) if hosted else (127, 256, 260, 264, 267)
    for count in counts:
        with tempfile.TemporaryDirectory(prefix="playmancer-cyrillic-") as directory:
            exercise(Path(directory), count, hosted, expected_sha)
