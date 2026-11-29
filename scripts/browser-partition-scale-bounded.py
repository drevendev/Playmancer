#!/usr/bin/env python3
"""Measure and verify the bounded partition on the same sparse release fixture.

Compare raw trial metrics with the pinned eager baseline, not real-user INP.
Synthetic capacity data is never real inventory.
"""
import json
import re
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

site = Path(sys.argv[1]).resolve()
out = Path(__file__).resolve().parents[1] / '.test-artifacts'
out.mkdir(exist_ok=True)
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(site)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
report = {
    'fixture': 'multi-store-genre-pilot-scale-fixture-1000',
    'measurement': 'Browser event capture to second requestAnimationFrame, ms; includes synchronous handler and frame scheduling, not INP or isolated ranking CPU.',
    'baselineCommit': 'c6407922de362eefa099029c34bc0dee4df429a0',
    'baselineArtifact': 15286255098,
    'trials': [],
}


def measure(page, event, target_id, action):
    page.evaluate("""([kind, id]) => {
        window.__partitionMeasure = null;
        const listener = e => {
            if (!e.target.closest('#' + id)) return;
            document.removeEventListener(kind, listener, true);
            const start = performance.now();
            requestAnimationFrame(() => requestAnimationFrame(() => {
                window.__partitionMeasure = performance.now() - start;
            }));
        };
        document.addEventListener(kind, listener, true);
    }""", [event, target_id])
    action()
    page.wait_for_function('window.__partitionMeasure !== null')
    return round(page.evaluate('window.__partitionMeasure'), 3)


def snapshot(page):
    return page.evaluate("""() => {
        const list = document.querySelector('#partition-list');
        const rows = [...list.querySelectorAll(':scope > li')];
        return {
            open: document.querySelector('#uncertainty').open,
            rows: rows.length,
            ids: rows.map(r => r.dataset.gameId),
            descendants: list.querySelectorAll('*').length,
            documentElements: document.querySelectorAll('*').length,
            uncertain: rows.filter(r => r.textContent.startsWith('Uncertain ·')).length,
            excluded: rows.filter(r => r.textContent.startsWith('Excluded ·')).length,
            rankedMounted: document.querySelectorAll('#results > li').length,
            horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
            title: document.querySelector('#uncertainty-title').textContent,
            status: document.querySelector('#status').textContent,
        };
    }""")


try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        report['browser'] = browser.version
        for width in (1280, 390, 320):
            for trial in range(1, 4):
                page = browser.new_page(viewport={'width': width, 'height': 844}, reduced_motion='reduce')
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                row = {'width': width, 'trial': trial}
                report['trials'].append(row)
                try:
                    response = page.goto(url)
                    assert response and response.ok
                    assert page.locator('meta[name="playmancer-catalog"]').get_attribute('content') == report['fixture']
                    page.locator('#intro-sample').click()
                    assert page.locator('#seeds > li').count() == 2
                    assert not page.locator('#uncertainty').evaluate('el => el.open')
                    row['beforeFilters'] = snapshot(page)
                    row['platformChangeMs'] = measure(page, 'change', 'platform',
                        lambda: page.locator('#platform').select_option('linux'))
                    row['coopChangeMs'] = measure(page, 'change', 'coop',
                        lambda: page.locator('#coop').check())
                    strict_hash = page.evaluate('location.hash')
                    assert strict_hash.startswith('#basket=')
                    row['closed'] = closed = snapshot(page)
                    counts = re.fullmatch(r'Uncertain \((\d+)\) and excluded \((\d+)\) profiles', closed['title'])
                    assert counts, closed
                    uncertain, excluded = map(int, counts.groups())
                    assert uncertain >= 965 and uncertain + excluded == 1000, closed
                    assert closed['rankedMounted'] == 0 and not closed['open'], closed
                    assert f'{uncertain} uncertain' in closed['status'] and f'{excluded} excluded' in closed['status']
                    assert closed['rows'] == closed['descendants'] == 0, closed
                    assert (uncertain, excluded) == (998, 2), closed
                    summary = page.locator('#uncertainty-title')
                    summary.focus()
                    row['openMs'] = measure(page, 'click', 'uncertainty-title', lambda: summary.press('Enter'))
                    row['opened'] = opened = snapshot(page)
                    assert opened['open'] and opened['rows'] == 24, opened
                    assert page.evaluate('document.activeElement.id') == 'uncertainty-title'
                    assert page.locator('#partition-prev').is_disabled()
                    seen, totals, late_found = [], [0, 0], False
                    store_found = False
                    next_page = page.locator('#partition-next')
                    for number in range(42):
                        current = snapshot(page)
                        assert current['rows'] == min(24, 1000 - number * 24), current
                        assert current['horizontalOverflow'] <= 1
                        assert current['uncertain'] + current['excluded'] == current['rows']
                        seen.extend(current['ids'])
                        totals[0] += current['uncertain']
                        totals[1] += current['excluded']
                        late = page.locator('#partition-list > li[data-game-id="fixture:scale-0965"]')
                        if late.count():
                            assert late.count() == 1 and 'Uncertain · ZZ Scale fixture 0965:' in late.inner_text()
                            link = late.locator('a.fact-compare-link')
                            assert link.count() == 1
                            state = json.loads(unquote(urlsplit(link.get_attribute('href')).fragment.removeprefix('facts=')))
                            assert state['catalog'] == report['fixture'] and state['query'] == 'fixture:scale-0965'
                            assert link.get_attribute('target') == '_blank'
                            assert link.get_attribute('rel') == 'noopener noreferrer'
                            late_found = True
                        hades = page.locator('#partition-list > li').filter(has_text='Uncertain · Hades:')
                        if hades.count():
                            assert hades.locator('a[href*="store.steampowered.com/app/1145360"]').count() == 1
                            store_found = True
                        assert page.evaluate('location.hash') == strict_hash
                        if number < 41:
                            assert next_page.is_enabled()
                            next_page.press('Enter')
                        else:
                            assert next_page.is_disabled()
                    assert len(seen) == len(set(seen)) == 1000 and None not in seen
                    assert totals == [uncertain, excluded] and late_found and store_found
                    assert set(seen) >= {'fixture:scale-' + str(i).zfill(4) for i in range(1, 966)}
                    assert page.evaluate('document.activeElement.id') == 'partition-list'
                    page.locator('#partition-prev').press('Enter')
                    assert snapshot(page)['ids'] == seen[960:984]
                    page.locator('#partition-first').press('Enter')
                    assert snapshot(page)['ids'] == seen[:24]
                    assert page.evaluate('document.activeElement.id') == 'partition-list'
                    row['traversedRows'] = len(seen)
                    row['pages'] = 42
                    assert page.evaluate('location.hash') == strict_hash
                    assert page.locator('#platform').input_value() == 'linux' and page.locator('#coop').is_checked()
                    assert max(closed['horizontalOverflow'], opened['horizontalOverflow']) <= 1
                    if trial == 1:
                        page.screenshot(path=str(out / f'partition-scale-bounded-{width}.png'))
                    summary.focus()
                    row['closeMs'] = measure(page, 'click', 'uncertainty-title', lambda: summary.press('Enter'))
                    row['reclosed'] = reclosed = snapshot(page)
                    assert not reclosed['open'] and reclosed['rows'] == reclosed['descendants'] == 0, reclosed
                    assert page.evaluate('location.hash') == strict_hash
                    # Reload the exact shared basket, with no page number encoded.
                    page.reload()
                    assert page.evaluate('location.hash') == strict_hash
                    assert page.locator('#platform').input_value() == 'linux' and page.locator('#coop').is_checked()
                    assert snapshot(page)['rows'] == 0
                    assert snapshot(page)['title'] == closed['title']
                    summary.press('Enter')
                    page.locator('#partition-next').wait_for(state='visible')
                    assert snapshot(page)['ids'] == seen[:24]
                    # A filter change while open resets to page one; explicit
                    # hidden-result restoration must not relax those filters.
                    page.locator('#partition-next').press('Enter')
                    page.locator('#coop').uncheck()
                    assert page.locator('#partition-prev').is_disabled()
                    page.locator('#platform').select_option('any')
                    hide = page.locator('#results button[aria-label^="Hide "]').first
                    hidden_name = hide.get_attribute('aria-label').removeprefix('Hide ')
                    hide.click()
                    page.locator('#platform').select_option('linux')
                    page.locator('#coop').check()
                    hidden_hash = page.evaluate('location.hash')
                    while page.locator('#partition-next').is_enabled():
                        page.locator('#partition-next').press('Enter')
                    restore = page.get_by_role('button', name='Restore ' + hidden_name, exact=True)
                    assert restore.is_visible()
                    restore.press('Enter')
                    assert page.evaluate('document.activeElement.id') == 'uncertainty-title'
                    assert page.evaluate('location.hash') != hidden_hash
                    assert page.locator('#platform').input_value() == 'linux' and page.locator('#coop').is_checked()
                    assert snapshot(page)['title'] == closed['title']
                    page.locator('#intro-empty').click()
                    empty = snapshot(page)
                    assert empty['rows'] == 0 and empty['title'] == 'Uncertain (0) and excluded (0) profiles'
                    assert page.locator('#partition-next').is_disabled()
                    assert not errors, errors
                    row['passed'] = True
                finally:
                    row['pageErrors'] = errors
                    page.close()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
    (out / 'partition-scale-bounded.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
