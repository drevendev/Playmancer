#!/usr/bin/env python3
"""Measure the existing eager partition on the nonpublished sparse release.

This is a baseline characterization, not a latency budget or a bounded-DOM
acceptance claim. The fixture is synthetic capacity data, never real inventory.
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
                    # Characterize the existing defect, not the desired future cap.
                    assert closed['rows'] == 1000 and closed['uncertain'] == uncertain and closed['excluded'] == excluded, closed
                    summary = page.locator('#uncertainty-title')
                    summary.focus()
                    row['openMs'] = measure(page, 'click', 'uncertainty-title', lambda: summary.press('Enter'))
                    row['opened'] = opened = snapshot(page)
                    assert opened['open'] and opened['rows'] == closed['rows'], opened
                    assert page.evaluate('document.activeElement.id') == 'uncertainty-title'
                    late = page.locator('#partition-list > li').filter(has_text='Uncertain · ZZ Scale fixture 0965:')
                    assert late.count() == 1
                    link = late.locator('a.fact-compare-link')
                    assert link.count() == 1
                    state = json.loads(unquote(urlsplit(link.get_attribute('href')).fragment.removeprefix('facts=')))
                    assert state['catalog'] == report['fixture'] and state['query'] == 'fixture:scale-0965'
                    assert link.get_attribute('target') == '_blank'
                    assert link.get_attribute('rel') == 'noopener noreferrer'
                    assert page.evaluate('location.hash') == strict_hash
                    assert page.locator('#platform').input_value() == 'linux' and page.locator('#coop').is_checked()
                    assert max(closed['horizontalOverflow'], opened['horizontalOverflow']) <= 1
                    if trial == 1:
                        page.screenshot(path=str(out / f'partition-scale-baseline-{width}.png'))
                    row['closeMs'] = measure(page, 'click', 'uncertainty-title', lambda: summary.press('Enter'))
                    row['reclosed'] = reclosed = snapshot(page)
                    assert not reclosed['open'] and reclosed['rows'] == closed['rows'], reclosed
                    assert page.evaluate('location.hash') == strict_hash
                    assert not errors, errors
                    row['passed'] = True
                finally:
                    row['pageErrors'] = errors
                    page.close()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
    (out / 'partition-scale-baseline.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
