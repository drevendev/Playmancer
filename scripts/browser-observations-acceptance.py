#!/usr/bin/env python3
"""Real HTTP observation explorer acceptance; no screenshots are fabricated."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import re
from pathlib import Path
import subprocess
import threading
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / '.test-artifacts'
OUT.mkdir(exist_ok=True)
parser = argparse.ArgumentParser()
parser.add_argument('--site', type=Path)
parser.add_argument('--engine', choices=('chromium','firefox','all'), default='chromium')
parser.add_argument('--chromium', help='Optional local Chromium executable; CI uses its pinned browser')
args = parser.parse_args()
site = args.site or OUT / 'observations-site'
hosted = os.environ.get('PLAYMANCER_HOSTED_URL')
expected_sha = os.environ.get('PLAYMANCER_EXPECTED_SHA')
if hosted:
    if hosted.rstrip('/') != 'https://drevendev.github.io/Playmancer' or not re.fullmatch('[a-f0-9]{40}', expected_sha or ''):
        raise ValueError('Hosted observations require the canonical Pages URL and exact expected SHA')
if args.site is None and not hosted:
    subprocess.run(['node', 'scripts/build-release.mjs', str(site)], cwd=ROOT, check=True)

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = thread = None
if not hosted:
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(site.resolve())))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
base = hosted.rstrip('/') + '/' if hosted else f'http://127.0.0.1:{server.server_port}/'
results = []
expected_count = int(os.environ.get('PLAYMANCER_EXPECTED_CATALOG_COUNT', '156'))
large_catalog = expected_count > 64

def choose_game(page, side, game_id):
    # Use the public side filter instead of assuming every option is mounted.
    if large_catalog:
        page.locator(f'#{side}-filter').fill(game_id)
    page.locator(f'#{side}').select_option(game_id)
    if large_catalog:
        page.locator(f'#{side}-filter').fill('')
        assert page.locator(f'#{side}').input_value() == game_id
        assert page.locator(f'#{side} option').count() <= 26

def check_catalog_pages(page, label):
    cards = page.locator('.game-card')
    if not large_catalog:
        check(cards.count() == expected_count, f'{label}: complete catalog with unknowns')
        return
    expected_ids = {game['id'] for game in json.loads(
        (ROOT / f'examples/catalog.multistore-{expected_count}.real.json').read_text())['games']}
    check(len(expected_ids) == expected_count, f'{label}: pinned catalog unique IDs')
    prev = page.locator('#observation-prev')
    nxt = page.locator('#observation-next')
    pages = []
    for start in range(0, expected_count, 24):
        ids = cards.evaluate_all('(cards)=>cards.map(c=>c.dataset.gameId)')
        size = min(24, expected_count - start)
        check(len(ids) == size and len(set(ids)) == size, f'{label}: bounded page at {start}')
        check(prev.is_disabled() == (start == 0) and
              nxt.is_disabled() == (start + size == expected_count), f'{label}: page boundaries at {start}')
        check(f'Showing {start + 1}–{start + size}' in page.locator('#search-status').inner_text(),
              f'{label}: visible page range at {start}')
        pages.append(ids)
        if start + size < expected_count:
            nxt.focus()
            nxt.press('Enter')
    flattened = [game_id for batch in pages for game_id in batch]
    check(len(flattened) == expected_count and set(flattened) == expected_ids,
          f'{label}: complete pinned catalog across pages without duplicates')
    for ids in reversed(pages[:-1]):
        prev.focus()
        prev.press('Enter')
        check(cards.evaluate_all('(cards)=>cards.map(c=>c.dataset.gameId)') == ids,
              f'{label}: reverse paging preserves exact order')
    check(prev.is_disabled() and nxt.is_enabled(), f'{label}: first page restored')

def check(condition, name):
    results.append({'name': name, 'pass': bool(condition)})
    assert condition, name

try:
    with sync_playwright() as p:
        for engine in (('chromium','firefox','webkit') if args.engine == 'all' else (args.engine,)):
            browser = getattr(p, engine).launch(headless=True, **({'executable_path': args.chromium} if args.chromium and engine == 'chromium' else {}))
            for width in (1280, 390, 320):
                context = browser.new_context(viewport={'width': width, 'height': 900}, reduced_motion='reduce')
                page = context.new_page()
                errors, external = [], []
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.on('request', lambda req: external.append(req.url) if urlsplit(req.url).netloc != urlsplit(base).netloc else None)
                page.goto(base, wait_until='networkidle')
                original = page.url
                entry = page.get_by_role('link', name='Explore gameplay facts (new tab)')
                check(entry.get_attribute('target') == '_blank', f'{engine}/{width}: basket remains in original tab')
                # Each recommendation must expose an ordered, individually
                # versioned comparison for every selected favorite, not just
                # the first basket item. Expanding links never changes ranking.
                first_result = page.locator('#results .card').first
                check(first_result.count() == 1, f'{engine}/{width}: sample has a recommendation')
                seed_names = page.locator('#seeds .seed-name').all_inner_texts()
                check(len(seed_names) >= 2, f'{engine}/{width}: sample contains multiple favorites')
                # A separate recommendation card exposes only positively shared
                # reviewed facts; opening the disclosure cannot mutate ranking.
                probe = context.new_page()
                probe.goto(base, wait_until='networkidle')
                # Choose source-backed genre-overlapping favorites so the
                # production ranker independently recommends Dwarf Fortress:
                # Factorio (survival) + Terraria (sandbox). Selected gameplay
                # observations are NOT used for eligibility or ranking.
                probe.locator('#clear').click()
                for title in ('Factorio', 'Terraria'):
                    probe.locator('#search').fill(title)
                    probe.get_by_role('button', name=f'Add {title}', exact=True).click()
                if probe.locator('#results-view').is_visible():
                    probe.locator('#results-view').click()
                dwarf = probe.locator('#results > li[data-game-id="wikidata:q248810"]')
                check(dwarf.count() == 1,
                      f'{engine}/{width}: genre-supported Dwarf Fortress remains a recommendation')
                overlap = dwarf.locator('details.observed-overlap')
                check(overlap.count() == 1 and
                      'positive observations' in overlap.locator('summary').inner_text(),
                      f'{engine}/{width}: shared partial gameplay evidence is discoverable')
                order_before = probe.locator('#results > li').evaluate_all(
                    'cards => cards.map(card => card.dataset.gameId)')
                overlap.locator('summary').click()
                detail = overlap.inner_text()
                check('With Factorio:' in detail and 'With Terraria:' in detail and
                      'Constructing structures' in detail and
                      'not a full feature comparison' in detail and
                      'do not change ranking' in detail,
                      f'{engine}/{width}: Terraria building receipt is explained without fit claims')
                source_links = overlap.locator('a.fact-compare-link')
                check(source_links.count() == 2,
                      f'{engine}/{width}: each supported favorite has a direct receipt link')
                for i, (favorite_id, favorite_name) in enumerate((
                        ('wikidata:q16972008', 'Factorio'),
                        ('wikidata:q332697', 'Terraria'))):
                    source_link = source_links.nth(i)
                    fragment = urlsplit(source_link.get_attribute('href')).fragment
                    check(fragment.startswith('facts='),
                          f'{engine}/{width}: source comparison is version-pinned')
                    pinned = json.loads(unquote(fragment[len('facts='):]))
                    expected = {
                        'pair': [favorite_id, 'wikidata:q248810'],
                        'catalog': entry.get_attribute('data-observation-catalog'),
                        'version': entry.get_attribute('data-observation-version'),
                        'evidence': entry.get_attribute('data-observation-evidence'),
                        'text': f'Inspect sources with {favorite_name} (new tab)',
                        'target': '_blank',
                        'rel': 'noopener noreferrer',
                    }
                    actual = {
                        'pair': pinned.get('pair'),
                        'catalog': pinned.get('catalog'),
                        'version': pinned.get('version'),
                        'evidence': pinned.get('evidence'),
                        'text': source_link.inner_text(),
                        'target': source_link.get_attribute('target'),
                        'rel': source_link.get_attribute('rel'),
                    }
                    for field, value in expected.items():
                        check(actual[field] == value,
                              f'{engine}/{width}/{favorite_name}: {field}: expected {value!r}, got {actual[field]!r}')
                    box = source_link.bounding_box()
                    min_height = source_link.evaluate('link => getComputedStyle(link).minHeight')
                    check(box is not None and box['height'] >= 44,
                          f'{engine}/{width}/{favorite_name}: touch target height >=44px, '
                          f'got {None if box is None else box["height"]!r}px '
                          f'(computed min-height {min_height!r})')
                with context.expect_page() as source_tab:
                    source_links.first.click()
                source_view = source_tab.value
                source_view.wait_for_load_state('networkidle')
                check(source_view.locator('#left').input_value() == 'wikidata:q16972008' and
                      source_view.locator('#right').input_value() == 'wikidata:q248810' and
                      source_view.locator('#comparison a[href="https://www.bay12games.com/dwarves/features.html"]').count() >= 1,
                      f'{engine}/{width}: direct receipt link opens the correct sourced pair')
                source_view.close()
                check(probe.locator('#results > li').evaluate_all(
                    'cards => cards.map(card => card.dataset.gameId)') == order_before,
                    f'{engine}/{width}: revealing partial facts never reranks')
                if engine == 'chromium' and width in (1280, 390):
                    probe.screenshot(path=str(OUT / f'observations-inline-gameplay-overlap-{width}.png'),
                                     full_page=True)
                probe.close()
                chooser = first_result.locator('details.fact-compare-menu')
                check(chooser.count() == 1, f'{engine}/{width}: per-favorite comparison disclosure')
                chooser.locator('summary').click()
                # A recommendation must disclose its independently selected
                # positive facts, distinct from the fit evidence coverage.
                first_id = first_result.get_attribute('data-game-id')
                inventory = json.loads(page.locator('#inline-gameplay-facts').text_content())
                selected_count = next((len(game['facts']) for game in inventory['games']
                                       if game['id'] == first_id), 0)
                count_copy = (f'{selected_count} selected positive gameplay facts (partial)'
                              if selected_count else 'gameplay facts unreviewed (unknown, not absent)')
                check(count_copy in chooser.locator('summary').inner_text(),
                      f'{engine}/{width}: ranked candidate discloses partial or unknown fact inventory')
                direct = chooser.locator('a.basket-fact-link')
                check(direct.count() == 1 and direct.inner_text() ==
                      f'Inspect gameplay fact sources for {first_result.locator("h3").inner_text()} (new tab)' and
                      direct.get_attribute('target') == '_blank' and
                      direct.get_attribute('rel') == 'noopener noreferrer' and
                      direct.bounding_box()['height'] >= 44,
                      f'{engine}/{width}: ranked candidate has a safe touch-sized direct source action')
                direct_hash = urlsplit(direct.get_attribute('href')).fragment
                check(direct_hash.startswith('facts='),
                      f'{engine}/{width}: ranked fact inspection carries versioned state')
                direct_state = json.loads(unquote(direct_hash[len('facts='):]))
                check(direct_state == {
                    'version': entry.get_attribute('data-observation-version'),
                    'catalog': entry.get_attribute('data-observation-catalog'),
                    'evidence': entry.get_attribute('data-observation-evidence'),
                    'pair': [], 'query': first_id, 'tag': ''
                }, f'{engine}/{width}: ranked fact lookup uses canonical ID and exact evidence versions')
                with page.expect_popup() as direct_popup:
                    direct.click()
                inspected = direct_popup.value
                inspected.wait_for_load_state('networkidle')
                check(inspected.locator(f'#observation-games article[data-game-id="{first_id}"]').count() == 1 and
                      not inspected.locator('#link-error').is_visible(),
                      f'{engine}/{width}: ranked candidate opens its own source-backed inventory')
                inspected.close()
                check(page.url == original and
                      first_result.get_attribute('data-game-id') == first_id,
                      f'{engine}/{width}: source inspection preserves the original basket and result')
                check(chooser.locator('summary').bounding_box()['height'] >= 44,
                      f'{engine}/{width}: comparison disclosure is touch accessible')
                compare = chooser.locator('a.fact-compare-link')
                check(compare.count() == len(seed_names),
                      f'{engine}/{width}: one comparison link per ordered favorite')
                pairs = []
                for index, favorite_name in enumerate(seed_names):
                    link = compare.nth(index)
                    # Capture the original predicates individually before asserting.
                    expected_text = f'With {favorite_name} (new tab)'
                    actual_text = link.inner_text()
                    target = link.get_attribute('target')
                    rel = link.get_attribute('rel')
                    box = link.bounding_box()
                    layout = link.evaluate("""node => ({
                        minHeight: getComputedStyle(node).minHeight,
                        display: getComputedStyle(node).display,
                        details: Array.from(node.closest('li[data-game-id]').querySelectorAll('details'),
                            item => ({className: item.className, open: item.open})),
                        documentFocused: document.hasFocus(),
                        activeElement: document.activeElement?.tagName
                    })""")
                    diagnostic = dict(engine=engine, width=width, favorite=index,
                                      expected=expected_text, actual=actual_text,
                                      target=target, rel=rel, box=box, layout=layout,
                                      candidate=first_result.get_attribute('data-game-id'))
                    predicates = {
                        'text': actual_text == expected_text,
                        'target': target == '_blank',
                        'rel': rel == 'noopener noreferrer',
                        'height': box is not None and box['height'] >= 44,
                    }
                    print('Favorite comparison target: ' + json.dumps(
                        dict(diagnostic, predicates=predicates), ensure_ascii=False), flush=True)
                    if not all(predicates.values()):
                        page.screenshot(path=str(OUT / f'observations-compare-failure-{engine}-{width}.png'),
                                        full_page=True)
                    check(all(predicates.values()),
                          f'{engine}/{width}: favorite {index} has a keyboard/touch link: {diagnostic!r}')
                    fragment = urlsplit(link.get_attribute('href')).fragment
                    check(fragment.startswith('facts='), f'{engine}/{width}: pinned comparison deep link')
                    pinned = json.loads(unquote(fragment[len('facts='):]))
                    check(pinned['catalog'] == entry.get_attribute('data-observation-catalog') and
                          pinned['version'] == entry.get_attribute('data-observation-version') and
                          pinned['evidence'] == entry.get_attribute('data-observation-evidence') and
                          pinned['pair'][1] == first_result.get_attribute('data-game-id') and
                          pinned['pair'][0] != pinned['pair'][1] and
                          pinned['query'] == '' and pinned['tag'] == '',
                          f'{engine}/{width}: favorite {index} retains exact source revisions and candidate')
                    pairs.append(pinned['pair'][0])
                check(len(set(pairs)) == len(seed_names),
                      f'{engine}/{width}: distinct favorites are not silently substituted')
                # Choose the last favorite so a regression to the former
                # first-only link fails even if the initial pair still works.
                with page.expect_popup() as paired_popup:
                    compare.last.click()
                paired = paired_popup.value
                paired.wait_for_load_state('networkidle')
                check(paired.locator('#left').input_value() == pairs[-1] and
                      paired.locator('#right').input_value() == first_result.get_attribute('data-game-id') and
                      not paired.locator('#link-error').is_visible(),
                      f'{engine}/{width}: selected non-first favorite and result restored')
                check('partial observations' in paired.locator('#comparison').inner_text() or
                      'comparison is incomplete' in paired.locator('#comparison').inner_text(),
                      f'{engine}/{width}: incomplete evidence disclosed, not called fit')
                check(page.url == original, f'{engine}/{width}: comparison does not mutate basket')
                paired.close()
                # Basket pairs are separately navigable: all ordered selections
                # generate n*(n-1)/2 version-pinned, non-ranking comparisons.
                basket_box = page.locator('#basket-fact-comparisons')
                check(basket_box.is_visible(), f'{engine}/{width}: favorite-pair comparison visible for two seeds')
                basket_summary = basket_box.locator('summary')
                basket_summary.click()
                check(basket_summary.bounding_box()['height'] >= 44,
                      f'{engine}/{width}: basket pair disclosure has a touch-sized target')
                basket_link = basket_box.locator('a.basket-fact-link')
                expected_pair = f'{seed_names[0]} ↔ {seed_names[1]} (new tab)'
                pair_count = basket_link.count()
                pair_diagnostic = dict(engine=engine, width=width, count=pair_count,
                                       expected=expected_pair, actual=None, target=None,
                                       rel=None, box=None, layout=None)
                if pair_count:
                    pair = basket_link.first
                    pair_diagnostic.update(actual=pair.inner_text(),
                                           target=pair.get_attribute('target'),
                                           rel=pair.get_attribute('rel'),
                                           box=pair.bounding_box(),
                                           layout=pair.evaluate("""node => ({
                        minHeight: getComputedStyle(node).minHeight,
                        display: getComputedStyle(node).display,
                        detailsOpen: node.closest('details')?.open,
                        parent: node.closest('#basket-fact-comparisons')?.parentElement.id,
                        documentFocused: document.hasFocus(),
                        activeElement: document.activeElement?.tagName
                    })"""))
                pair_box = pair_diagnostic['box']
                pair_predicates = {
                    'count': pair_count == 1,
                    'text': pair_diagnostic['actual'] == expected_pair,
                    'height': pair_box is not None and pair_box['height'] >= 44,
                    'target': pair_diagnostic['target'] == '_blank',
                    'rel': pair_diagnostic['rel'] == 'noopener noreferrer',
                }
                print('Basket pair target: ' + json.dumps(
                    dict(pair_diagnostic, predicates=pair_predicates), ensure_ascii=False), flush=True)
                if not all(pair_predicates.values()):
                    page.screenshot(path=str(OUT / f'observations-pair-failure-{engine}-{width}.png'),
                                    full_page=True)
                check(all(pair_predicates.values()),
                      f'{engine}/{width}: exactly one safe, readable pair link: {pair_diagnostic!r}')
                pair_fragment = urlsplit(basket_link.first.get_attribute('href')).fragment
                check(pair_fragment.startswith('facts='), f'{engine}/{width}: basket pair has versioned state')
                pair_state = json.loads(unquote(pair_fragment[len('facts='):]))
                check(pair_state == {
                    'version': entry.get_attribute('data-observation-version'),
                    'catalog': entry.get_attribute('data-observation-catalog'),
                    'evidence': entry.get_attribute('data-observation-evidence'),
                    'pair': pairs[:2], 'query': '', 'tag': ''
                }, f'{engine}/{width}: basket pair preserves exact favorite IDs and source versions')
                with page.expect_popup() as favorites_popup:
                    basket_link.first.click()
                favorites_view = favorites_popup.value
                favorites_view.wait_for_load_state('networkidle')
                check(favorites_view.locator('#left').input_value() == pairs[0] and
                      favorites_view.locator('#right').input_value() == pairs[1] and
                      not favorites_view.locator('#link-error').is_visible(),
                      f'{engine}/{width}: pair restores correct favorite IDs')
                favorites_view.close()
                check(page.url == original, f'{engine}/{width}: pair comparison leaves basket URL unchanged')

                # Isolate basket mutations from the primary recommendation flow.
                expanded = context.new_page()
                expanded.goto(base, wait_until='networkidle')
                for name in ('Inscryption', 'Dwarf Fortress', 'FTL: Faster Than Light'):
                    expanded.locator('#search').fill(name)
                    expanded.get_by_role('button', name=f'Add {name}').click()
                five_names = expanded.locator('#seeds .seed-name').all_inner_texts()
                expanded_box = expanded.locator('#basket-fact-comparisons')
                expanded_box.locator('summary').click()
                five_links = expanded_box.locator('a.basket-fact-link')
                expected_labels = [
                    f'{five_names[i]} ↔ {five_names[j]} (new tab)'
                    for i in range(len(five_names)) for j in range(i + 1, len(five_names))
                ]
                check(len(five_names) == 5 and five_links.count() == 10 and
                      five_links.all_inner_texts() == expected_labels,
                      f'{engine}/{width}: five favorites show all ten ordered pairs')
                # Weight edits rerank but must not close an open pair chooser.
                options = expanded.locator('#seeds .seed-options > summary')
                if options.count():  # The exact historical diagnostic baseline predates compact favorites.
                    options.first.click()
                expanded.locator('#seeds input[type=range]').first.focus()
                expanded.locator('#seeds input[type=range]').first.press('ArrowRight')
                check(expanded_box.locator('details').get_attribute('open') is not None and
                      expanded_box.locator('a.basket-fact-link').count() == 10 and
                      expanded.locator('#seeds input[type=range]').first.evaluate(
                          'el => document.activeElement === el'),
                      f'{engine}/{width}: reranking preserves pair disclosure and keyboard focus')
                for name in ('FTL: Faster Than Light', 'Dwarf Fortress'):
                    expanded.get_by_role('button', name=f'Remove {name}').click()
                check(expanded_box.is_visible() and expanded_box.locator('a.basket-fact-link').count() == 3,
                      f'{engine}/{width}: removing two favorites leaves three current pairs')
                expanded.get_by_role('button', name='Remove Inscryption').click()
                check(expanded_box.is_visible() and expanded_box.locator('a.basket-fact-link').count() == 1,
                      f'{engine}/{width}: two favorites retain one pair')
                expanded.get_by_role('button', name=f'Remove {seed_names[1]}').click()
                check(not expanded_box.is_visible() and expanded_box.locator('a.basket-fact-link').count() == 0,
                      f'{engine}/{width}: one-seed basket hides fact comparison')
                expanded.close()
                with page.expect_popup() as popup:
                    entry.click()
                explore = popup.value
                explore.wait_for_load_state('networkidle')
                if expected_sha:
                    for document in (page, explore):
                        check(document.locator('meta[name="playmancer-revision"]').get_attribute('content') == expected_sha, f'{engine}/{width}: exact hosted revision')
                explore.on('pageerror', lambda error: errors.append(str(error)))
                explore.on('request', lambda req: external.append(req.url) if urlsplit(req.url).netloc != urlsplit(base).netloc else None)
                check(page.url == original, f'{engine}/{width}: original basket URL unchanged')
                check('122 dated facts' in explore.locator('#coverage').inner_text(), f'{engine}/{width}: honest coverage')
                # The explorer now mirrors main-player discovery: no entire
                # phrase hit -> every word must occur in this game's recorded
                # identity or selected positive facts. Strict fact filters
                # remain in force; share/restore preserves the exact query.
                explore.locator('#query').fill('Factorio Automating')
                check(explore.locator('.game-card').count() == 1 and
                      explore.locator('.game-card[data-game-id="wikidata:q16972008"]').count() == 1,
                      f'{engine}/{width}: cross-field name and sourced automation fact')
                explore.locator('#tag').select_option('mechanic:dashing')
                check(explore.locator('.game-card').count() == 0 and
                      'No recorded facts match' in explore.locator('#observation-games').inner_text(),
                      f'{engine}/{width}: tag filter cannot be relaxed by fallback search')
                explore.locator('#tag').select_option('mechanic:building')
                check(explore.locator('.game-card').count() == 1,
                      f'{engine}/{width}: supported tag and mixed search combine as AND')
                explore.locator('#show-link').click()
                multi_link = explore.locator('#share-url').input_value()
                explore.goto(multi_link, wait_until='networkidle')
                check(explore.locator('#query').input_value() == 'Factorio Automating' and
                      explore.locator('#tag').input_value() == 'mechanic:building' and
                      explore.locator('.game-card[data-game-id="wikidata:q16972008"]').count() == 1 and
                      not explore.locator('#link-error').is_visible(),
                      f'{engine}/{width}: cross-field query and fact filter survive share')
                explore.locator('#tag').select_option('')
                explore.locator('#query').fill('Factorio telegraphed')
                check(explore.locator('.game-card').count() == 0,
                      f'{engine}/{width}: terms from different games never falsely match')
                explore.locator('#query').fill('telegraphed')
                check(explore.locator('.game-card').count() == 1 and
                      'Into the Breach' in explore.locator('.game-card').first.inner_text(),
                      f'{engine}/{width}: official new gameplay fact searchable')
                explore.locator('#query').fill('fingerprints')
                check(explore.locator('.game-card').count() == 1 and
                      'Papers, Please' in explore.locator('.game-card').first.inner_text(),
                      f'{engine}/{width}: officially sourced document inspection searchable')
                explore.locator('#query').fill('drafting')
                check(explore.locator('.game-card').count() == 1 and
                      'Inscryption' in explore.locator('.game-card').first.inner_text(),
                      f'{engine}/{width}: officially sourced card drafting searchable')
                explore.locator('#query').fill('vertical traversal')
                check(explore.locator('.game-card').count() == 1 and
                      'Sekiro: Shadows Die Twice' in explore.locator('.game-card').first.inner_text(),
                      f'{engine}/{width}: official Sekiro vertical traversal fact searchable')
                explore.locator('#query').fill('digging')
                check(explore.locator('.game-card').count() == 2,
                      f'{engine}/{width}: Dwarf Fortress and Terraria have sourced digging observations')
                explore.locator('#query').fill('')
                choose_game(explore, 'left', 'wikidata:q109051201')
                choose_game(explore, 'right', 'wikidata:q48078440')
                check(explore.locator('#comparison').get_by_text('Deck building', exact=True).count() == 1,
                      f'{engine}/{width}: Inscryption and Slay the Spire share sourced deck building')
                check(explore.locator('#comparison a[href="https://www.inscryption.com/steam"]').count() >= 1,
                      f'{engine}/{width}: official Inscryption field receipt linked')
                choose_game(explore, 'left', 'wikidata:q248810')
                choose_game(explore, 'right', 'wikidata:q332697')
                check(explore.locator('#comparison').get_by_text('Digging into terrain', exact=True).count() == 1 and
                      explore.locator('#comparison a[href="https://www.bay12games.com/dwarves/features.html"]').count() >= 1,
                      f'{engine}/{width}: Dwarf Fortress / Terraria shared digging retains source receipt')
                explore.locator('#query').fill('')
                check_catalog_pages(explore, f'{engine}/{width}')
                explore.locator('#query').fill('Half-Life 2')
                late_card = explore.locator('.game-card[data-game-id="wikidata:q193581"]')
                check(late_card.count() == 1 and late_card.locator('.fact-list a').count() == 0,
                      f'{engine}/{width}: new game has no invented fact receipts')
                explore.locator('#query').fill('')
                explore.locator('#sample').click()
                for side, expected in (('left', 'Factorio'), ('right', 'Terraria')):
                    current = explore.locator(f'#{side}-current')
                    check(current.is_visible() and expected in current.inner_text(),
                          f'{engine}/{width}: sample selected value shown outside truncated select')
                check(explore.locator('#comparison-title').evaluate('(el)=>el===document.activeElement'), f'{engine}/{width}: sample focus')
                shared = explore.locator('#comparison > section')
                check(shared.get_by_text('Constructing structures', exact=True).count() == 1, f'{engine}/{width}: shared fact')
                check(shared.locator('a').count() == 2, f'{engine}/{width}: both field receipts')
                check('not a verified difference' in explore.locator('#comparison').inner_text(), f'{engine}/{width}: no fabricated mismatch')
                explore.locator('#query').fill('farming')
                check(explore.locator('.game-card').count() == 3, f'{engine}/{width}: gameplay search')
                explore.locator('#tag').select_option('mechanic:building')
                check(explore.locator('.game-card').count() == 1 and
                      'Dwarf Fortress' in explore.locator('.game-card').first.inner_text(),
                      f'{engine}/{width}: combined farming/building search isolates sourced Dwarf Fortress facts')
                explore.locator('#query').fill('')
                building_cards = explore.locator('.game-card').all_inner_texts()
                check(len(building_cards) == 5 and
                      all(sum(name in card for card in building_cards) == 1 for name in
                          ('Factorio', 'RimWorld', 'Dwarf Fortress', 'Terraria', 'Minecraft Legends')),
                      f'{engine}/{width}: five source-backed building fact matches')
                explore.locator('#show-link').click()
                link = explore.locator('#share-url').input_value()
                explore.goto(link, wait_until='networkidle')
                check(explore.locator('#left').input_value() == 'wikidata:q16972008' and explore.locator('#right').input_value() == 'wikidata:q332697', f'{engine}/{width}: ordered pair restored')
                check(explore.locator('#tag').input_value() == 'mechanic:building', f'{engine}/{width}: filter restored')
                for side in ('left', 'right'):
                    check(explore.locator(f'#{side}-current').evaluate("""el => el.textContent ===
                        'Selected: ' + document.getElementById(el.id.replace('-current', '')).selectedOptions[0].textContent"""),
                        f'{engine}/{width}: selected readout follows share restoration')
                # The skip link must not replace the versioned state fragment.
                explore.locator('#query').fill('building')
                explore.locator('#show-link').click()
                navigation_state = """() => ({
                    hash: location.hash,
                    controls: ['left','right','query','tag','share-url'].map(id => document.getElementById(id).value),
                    comparison: document.getElementById('comparison').textContent,
                    results: [...document.querySelectorAll('.game-card')].map(el => el.dataset.gameId)
                })"""
                before_skip = explore.evaluate(navigation_state)
                for activation in ('keyboard', 'pointer'):
                    skip = explore.get_by_role('link', name='Skip to game comparison')
                    skip.focus()
                    if activation == 'keyboard':
                        skip.press('Enter')
                    else:
                        skip.click()
                    # Observe after queued hashchange/focus work, not the transient anchor focus.
                    explore.evaluate('() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))')
                    check(explore.evaluate(navigation_state) == before_skip, f'{engine}/{width}: {activation} skip preserves pair, filters and share')
                    check(explore.locator('#comparison-title').evaluate('(el)=>el===document.activeElement'), f'{engine}/{width}: {activation} skip focus')
                    check(not explore.locator('#link-error').is_visible(), f'{engine}/{width}: {activation} skip has no link error')
                    check(explore.locator('#share-box').is_visible(), f'{engine}/{width}: {activation} skip retains share controls')
                explore.screenshot(path=str(OUT / f'observations-{engine}-{width}-skip.png'), full_page=False)
                explore.locator('#query').fill('')
                choose_game(explore, 'right', 'dreven:devmatch')
                check('not a zero match' in explore.locator('#comparison').inner_text(), f'{engine}/{width}: unknown comparison')
                choose_game(explore, 'left', 'dreven:devmatch')
                check('Choose two different games' in explore.locator('#action-status').inner_text(), f'{engine}/{width}: duplicate pair rejected')
                explore.goto(base + 'observations.html#facts=%7B%22version%22%3A%22future%22%7D')
                explore.locator('#link-error').wait_for(state='visible')
                check(explore.locator('#link-error').is_visible(), f'{engine}/{width}: incompatible link visible')
                check(explore.locator('#left').input_value() == '', f'{engine}/{width}: no silent substitute')
                check(not explore.locator('#left-current').is_visible() and not explore.locator('#right-current').is_visible(),
                      f'{engine}/{width}: invalid share leaves no stale selected readouts')
                explore.locator('#reset').click()
                explore.locator('#sample').click()
                explore.locator('#query').fill('Celeste')
                explore.get_by_text('Inspect sources for Celeste', exact=True).click()
                check(explore.locator('.game-card a[href="https://www.celestegame.com/changelog.html"]').count() == 2, f'{engine}/{width}: per-field Celeste URLs')
                explore.locator('#query').fill('Idle Fantasy Shop')
                owned = explore.locator('.game-card[data-game-id="dreven:idle-fantasy-shop"]')
                check(owned.count() == 1, f'{engine}/{width}: canonical owner game searchable')
                owned.get_by_text('Inspect sources for Idle Fantasy Shop', exact=True).click()
                check(owned.locator('.fact-list a').count() == 6, f'{engine}/{width}: six dated owner-game source receipts')
                check(owned.locator('.fact-list a[href*="/devlog/"]').count() == 6,
                      f'{engine}/{width}: first-party field-specific devlogs')
                check(owned.get_by_text('Stocking shop shelves', exact=True).count() == 1,
                      f'{engine}/{width}: confirmed shelf stocking fact')
                check(owned.get_by_text('Automating production', exact=True).count() == 0,
                      f'{engine}/{width}: no speculative factory-automation tag')
                for locator in ('#query', '#tag', '#left', '#right', '#sample', '#show-link'):
                    check(explore.locator(locator).bounding_box()['height'] >= 44, f'{engine}/{width}: touch size {locator}')
                if large_catalog:
                    for side in ('left', 'right'):
                        filter_input = explore.locator(f'#{side}-filter')
                        check(filter_input.is_visible() and filter_input.bounding_box()['height'] >= 44,
                              f'{engine}/{width}: visible touch-sized {side} filter')
                        filter_input.focus()
                        explore.keyboard.press('Tab')
                        check(explore.locator(f'#{side}').evaluate('(el)=>el===document.activeElement'),
                              f'{engine}/{width}: {side} filter keyboard flow')
                explore.locator('#left').focus()
                explore.keyboard.press('Tab')
                next_control = '#right-filter' if large_catalog else '#right'
                check(explore.locator(next_control).evaluate('(el)=>el===document.activeElement'), f'{engine}/{width}: keyboard flow')
                explore.locator('#query').fill('')
                explore.screenshot(path=str(OUT / f'observations-{engine}-{width}.png'), full_page=True)
                # An unknown game's long native option is intentionally truncated at
                # extreme zoom; the external, fully wrapping readout must not be.
                choose_game(explore, 'right', 'dreven:devmatch')
                for scale in (200, 400):
                    explore.evaluate('(scale)=>document.documentElement.style.fontSize=scale+"%"', scale)
                    layout = explore.evaluate("""() => ({
                        viewport: innerWidth,
                        document: document.documentElement.scrollWidth,
                        intrinsic: [...document.querySelectorAll('body, body *')].map(node => ({
                            node, excess: node.scrollWidth - node.clientWidth
                        })).filter(({node, excess}) => excess > 1 && node.clientWidth > 0)
                            .sort((a,b)=>b.excess-a.excess).slice(0, 12)
                            .map(({node, excess})=>({tag:node.tagName,id:node.id,
                                className: typeof node.className === 'string' ? node.className.slice(0,60):'',
                                scroll:node.scrollWidth,client:node.clientWidth,
                                text:node.textContent.slice(0,60)})),
                        offenders: [...document.querySelectorAll('body *')].map(node => ({
                            node, rect: node.getBoundingClientRect()
                        })).filter(({rect}) => rect.width > 0 && rect.right > innerWidth + 1)
                            .slice(0, 8).map(({node, rect}) => ({
                                tag: node.tagName, id: node.id, className: typeof node.className === 'string' ? node.className.slice(0, 80) : '',
                                right: Math.round(rect.right), width: Math.round(rect.width)
                            }))
                    })""")
                    check(layout['document'] <= layout['viewport'] + 1,
                          f'{engine}/{width}: {scale}% reflow; layout={layout}')
                    if scale == 400:
                        for side in ('left', 'right'):
                            readout = explore.locator(f'#{side}-current')
                            check(readout.is_visible() and readout.evaluate("""el => {
                                const side = el.id.replace('-current', '');
                                const select = document.getElementById(side);
                                return el.textContent === 'Selected: ' + select.selectedOptions[0].textContent
                                    && el.scrollWidth <= el.clientWidth + 1
                                    && getComputedStyle(el).whiteSpace === 'normal';
                            }"""), f'{engine}/{width}: 400% full wrapping {side} selected game')
                        # A page can have no horizontal overflow while tearing a heading
                        # into single-letter fragments. Assert actual rendered geometry.
                        for heading in ('h1', '#comparison-title', '#explore-title'):
                            words_whole = explore.locator(heading).evaluate("""el => {
                                const node = el.firstChild;
                                if (!node || node.nodeType !== Node.TEXT_NODE) return false;
                                return [...node.textContent.matchAll(/\\S+/gu)].every(word => {
                                    const range = document.createRange();
                                    range.setStart(node, word.index);
                                    range.setEnd(node, word.index + word[0].length);
                                    return range.getClientRects().length === 1;
                                });
                            }""")
                            check(words_whole, f'{engine}/{width}: 400% {heading} words remain whole')
                explore.locator('#comparison-title').scroll_into_view_if_needed()
                explore.screenshot(path=str(OUT / f'observations-{engine}-{width}-400.png'), full_page=False)
                check(not errors, f'{engine}/{width}: no JS errors {errors}')
                check(not external, f'{engine}/{width}: no external resource requests {external}')
                context.close()
            browser.close()
finally:
    if server:
        server.shutdown()
        server.server_close()
        thread.join(timeout=5)
    (OUT / 'observations-browser.json').write_text(json.dumps({'checks': results, 'passed': sum(r['pass'] for r in results), 'total': len(results)}, indent=2))
print(f"Observation browser checks: {sum(r['pass'] for r in results)}/{len(results)} PASS")
