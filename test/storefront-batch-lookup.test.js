import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { matchesRecordedStorefrontUrl, recordedStorefrontMatches } from "../src/demo.js";

const catalog = JSON.parse(readFileSync(new URL("../examples/catalog.multistore-189.real.json", import.meta.url), "utf8")).games;

test("batch storefront lookup preserves per-game matching for every released destination", () => {
  const links = catalog.flatMap(game => game.storeLinks.map(link => ({ game, ...link })));
  assert.equal(links.length, 244);
  for (const {game, url} of links) {
    for (const query of [url, url + (url.includes("?") ? "&" : "?") + "utm_source=test", url + "#details"]) {
      const expected = catalog.filter(row => matchesRecordedStorefrontUrl(row, query));
      assert.deepEqual(recordedStorefrontMatches(catalog, query), expected);
      assert.deepEqual(expected.map(row => row.id), [game.id]);
    }
  }
});

test("non-storefront text and invalid URLs never traverse the catalog", () => {
  const inaccessible = new Proxy([], {get() { throw new Error("unexpected catalog access"); }});
  for (const query of ["", "Stardew Valley", "Papers Please", "Бесконечное Лето",
    "http://store.steampowered.com/app/413150", "https://example.com/app/413150",
    "https://store.steampowered.com/bundle/413150", "https://play.google.com/store/apps/details?id=a.b&id=c.d",
    "https://user@store.steampowered.com/app/413150", "x".repeat(2049), null]) {
    assert.deepEqual(recordedStorefrontMatches(inaccessible, query), []);
  }
});

test("batch lookup retains catalog order and ambiguity rather than dropping a second match", () => {
  const a = {id:"a",storeLinks:[{url:"https://store.steampowered.com/app/123/first/"}]};
  const b = {id:"b",storeLinks:[{url:"https://store.steampowered.com/app/123/second/"}]};
  const catalog = [{id:"missing",storeLinks:[]},b,a];
  assert.deepEqual(recordedStorefrontMatches(catalog,"https://store.steampowered.com/app/123"),[b,a]);
  assert.deepEqual(recordedStorefrontMatches(catalog,"https://store.steampowered.com/app/1234"),[]);
});
