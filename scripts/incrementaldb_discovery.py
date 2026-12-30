"""List IncrementalDB game URLs and optionally collect store links for manual review."""
import argparse
import json
import re
import time
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

ORIGIN = "https://www.incrementaldb.com"
SITEMAP = ORIGIN + "/server-sitemap.xml"
# A few published slugs start with a hyphen. Preserve it for exact lookups.
GAME = re.compile(re.escape(ORIGIN) + r"/game/-?[a-z0-9][a-z0-9_-]{0,159}")
NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
AGENT = "PlaymancerCatalog/1.0 (+https://github.com/drevendev/Playmancer)"
MIB = 1024 * 1024


def game_urls(xml):
    # No external definitions or custom entity expansion in discovery inputs.
    if "<!DOCTYPE" in xml or "<!ENTITY" in xml:
        raise ValueError("Unexpected sitemap declaration")
    root = ElementTree.fromstring(xml)
    if root.tag != NS + "urlset":
        raise ValueError("Expected a sitemap urlset")
    urls = set()
    for entry in root.findall(NS + "url"):
        locations = entry.findall(NS + "loc")
        if len(locations) == 1 and len(locations[0]) == 0:
            url = (locations[0].text or "").strip()
            if GAME.fullmatch(url):
                urls.add(url)
    if not urls:
        raise ValueError("No IncrementalDB game URLs in sitemap")
    return sorted(urls)


def store_link(href):
    if not href or re.search(r"[\x00-\x20\x7f\\]", href):
        return None
    try:
        link = urlsplit(href)
    except ValueError:
        return None
    if link.scheme != "https":
        return None
    host = link.netloc.lower()
    if host == "store.steampowered.com":
        match = re.fullmatch(r"/app/([1-9][0-9]*)(?:/[a-zA-Z0-9_-]+)?/?", link.path)
        if match:
            app = match[1]
            return "steam", app, "https://store.steampowered.com/app/" + app
    elif host == "play.google.com" and link.path == "/store/apps/details":
        ids = parse_qs(link.query, keep_blank_values=True, max_num_fields=100).get("id", [])
        if len(ids) == 1 and re.fullmatch(r"[a-zA-Z][a-zA-Z0-9_]*(?:\.[a-zA-Z][a-zA-Z0-9_]*)+", ids[0]):
            return "googleplay", ids[0], "https://play.google.com/store/apps/details?id=" + ids[0]
    elif re.fullmatch(r"[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.itch\.io", host):
        if re.fullmatch(r"/[a-z0-9][a-z0-9-]*/?", link.path):
            key = host + link.path.rstrip("/")
            return "itch", key, "https://" + key
    return None


class StoreSection(HTMLParser):
    """Keep anchors inside the game's link section only. Ignore reviews and recommendations."""
    void = set("area base br col embed hr img input link meta param source track wbr".split())

    def __init__(self):
        super().__init__()
        self.stack = []
        self.found = False
        self.links = set()

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if not self.stack:
            if "gd-section-links" not in (attributes.get("class") or "").split() or tag in self.void:
                return
            self.found = True
        elif tag == "a":
            link = store_link(attributes.get("href"))
            if link:
                self.links.add(link)
        if tag not in self.void:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if self.stack and tag not in self.void and self.stack.pop() != tag:
            raise ValueError("Malformed IncrementalDB link section")


def page_stores(html):
    parser = StoreSection()
    parser.feed(html)
    parser.close()
    if not parser.found or parser.stack:
        raise ValueError("Missing or incomplete IncrementalDB link section")
    return [{"store": store, "id": key, "url": url} for store, key, url in sorted(parser.links)]


def bounded_text(stream, limit):
    data = stream.read(limit + 1)
    if len(data) > limit:
        raise ValueError("Discovery input exceeds byte limit")
    return data.decode("utf-8-sig")


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise ValueError("Unexpected IncrementalDB redirect")


def fetch(url, limit):
    if url not in (ORIGIN + "/robots.txt", SITEMAP) and not GAME.fullmatch(url):
        raise ValueError("Unexpected discovery URL")
    request = Request(url, headers={"User-Agent": AGENT})
    with build_opener(NoRedirect).open(request, timeout=15) as response:
        if response.status != 200 or response.geturl() != url:
            raise ValueError("Unexpected IncrementalDB response")
        return bounded_text(response, limit)


def public_reader():
    rules = RobotFileParser()
    rules.parse(fetch(ORIGIN + "/robots.txt", MIB // 2).splitlines())
    if not (rules.entries or rules.default_entry):
        raise ValueError("Unrecognized robots.txt")
    rate = rules.request_rate(AGENT)
    delay = max(2, rules.crawl_delay(AGENT) or 0, rate.seconds / max(1, rate.requests) if rate else 0)

    def read(url):
        if not rules.can_fetch(AGENT, url) or delay > 60:
            raise ValueError("Cannot fetch within robots.txt and pacing limits")
        time.sleep(delay)
        return fetch(url, 8 * MIB if url == SITEMAP else 2 * MIB)

    return read


def discover(read, offset=0, limit=None, slugs=None):
    if offset < 0 or (limit is not None and not 1 <= limit <= 10) or (offset and limit is None):
        raise ValueError("Use --limit 1..10 with an optional nonnegative --offset")
    if slugs is not None:
        if limit is not None or not 1 <= len(slugs) <= 10 or len(set(slugs)) != len(slugs):
            raise ValueError("Expected 1..10 distinct slugs without a range")
        requested = [ORIGIN + "/game/" + slug for slug in slugs]
        if not all(GAME.fullmatch(url) for url in requested):
            raise ValueError("Invalid IncrementalDB game slug")
    if read is None:
        read = public_reader()
    urls = game_urls(read(SITEMAP))
    if slugs is None and limit is None:
        games = [{"url": url} for url in urls]
    else:
        # An offset moves when the upstream index changes. Recheck a specific
        # batch by slug and reject missing entries before fetching any page.
        selected = requested if slugs is not None else urls[offset:offset + limit]
        if slugs is not None and not set(selected).issubset(urls):
            raise ValueError("A requested game is missing from the sitemap")
        games = [{
            "identity": {"provider": "incrementaldb", "id": url.rsplit("/", 1)[1],
                         "reference": url, "redirectQids": []},
            "name": None, "reviewedBaseGame": False, "releaseEvidence": None,
            "stores": page_stores(read(url))
        } for url in selected]
    return {"scope": "UNREVIEWED_DISCOVERY_ONLY", "total": len(urls), "games": games}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--online", action="store_true", help="Read public pages from IncrementalDB")
    source.add_argument("--sitemap", type=Path, help="Local sitemap XML")
    parser.add_argument("--pages", type=Path, help="Local folder containing <slug>.html")
    selection = parser.add_mutually_exclusive_group()
    selection.add_argument("--limit", type=int, help="Inspect 1..10 game pages, otherwise list URLs only")
    selection.add_argument("--slugs", help="Recheck 1..10 comma-separated game slugs present in the sitemap")
    parser.add_argument("--offset", type=int, default=0, help="Start at this zero-based position")
    args = parser.parse_args()
    details = args.limit is not None or args.slugs is not None
    if bool(args.pages) != (not args.online and details):
        parser.error("--pages is required only when inspecting local game pages")

    def local(url):
        path = args.sitemap if url == SITEMAP else args.pages / (url.rsplit("/", 1)[1] + ".html")
        if not path.is_file():
            raise ValueError(f"Expected a regular file at {path}")
        with path.open("rb") as stream:
            return bounded_text(stream, 8 * MIB if url == SITEMAP else 2 * MIB)

    try:
        slugs = args.slugs.split(",") if args.slugs is not None else None
        result = discover(None if args.online else local, args.offset, args.limit, slugs)
    except (OSError, ValueError, ElementTree.ParseError) as error:
        parser.error(str(error))
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
