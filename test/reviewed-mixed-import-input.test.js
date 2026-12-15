import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, truncateSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../scripts/import-reviewed-mixed.mjs", import.meta.url));
const fixture = name => readFileSync(new URL("../examples/" + name, import.meta.url));
const base = fixture("catalog.multistore-166.real.json");
const batch = fixture("reviewed-mixed-batch-168-2026-12-13.json");
const expected = fixture("catalog.multistore-168.real.json");
const maxBytes = 8 * 1024 * 1024;

function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), "playmancer-mixed-input-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const basePath = join(dir, "base.json"), batchPath = join(dir, "batch.json");
  const output = join(dir, "output.json");
  const reset = () => {
    writeFileSync(basePath, base);
    writeFileSync(batchPath, batch);
  };
  reset();
  const run = (b = basePath, p = batchPath) => {
    const result = spawnSync(process.execPath, [cli, b, p, output], {
      encoding: "utf8", timeout: 10000
    });
    assert.ifError(result.error);
    return result;
  };
  return { dir, basePath, batchPath, output, reset, run };
}

function insertBadBytes(source, needle, bytes) {
  const at = source.indexOf(needle);
  assert.notEqual(at, -1, "fixture contains the targeted JSON string");
  return Buffer.concat([source.subarray(0, at), Buffer.from(bytes), source.subarray(at)]);
}

test("direct mixed importer rejects malformed input before writing any output", t => {
  const { dir, basePath, batchPath, output, reset, run } = setup(t);
  const variants = [[0xff], [0xc0, 0xaf], [0xed, 0xa0, 0x80], [0xe2, 0x82]];
  for (const [path, data, needle, label] of [
    [basePath, base, "Stardew Valley", "Base snapshot"],
    [batchPath, batch, "Project Highrise", "Reviewed batch"]
  ]) {
    for (const bytes of variants) {
      reset();
      const malformed = insertBadBytes(data, needle, bytes);
      // The former decoder accepted syntactically valid JSON with replacement characters.
      assert.doesNotThrow(() => JSON.parse(malformed.toString("utf8")));
      writeFileSync(path, malformed);
      const result = run();
      assert.equal(result.status, 1, result.stderr);
      assert.match(result.stderr, new RegExp(label + " must contain valid UTF-8 JSON"));
      assert.equal(result.stdout, "");
      assert.equal(existsSync(output), false);
    }
    reset();
    writeFileSync(path, Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), data]));
    let result = run();
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, /valid UTF-8 JSON/);
    assert.equal(existsSync(output), false);
    reset();
    truncateSync(path, maxBytes + 1);
    result = run();
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, new RegExp(label + " exceeds 8388608 byte limit"));
    assert.equal(existsSync(output), false);
  }
  reset();
  for (const [b, p] of [[dir, batchPath], [basePath, dir]]) {
    const result = run(b, p);
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, /must be a regular file/);
    assert.equal(existsSync(output), false);
  }
});

test("valid direct import preserves historical bytes and refuses overwrite", t => {
  const { batchPath, output, run } = setup(t);
  let result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(readFileSync(output), expected);
  assert.equal(JSON.parse(result.stdout).games, 168);
  const changed = JSON.parse(batch);
  changed.games[0].name += " Бранте \uFFFD";
  writeFileSync(batchPath, JSON.stringify(changed));
  result = run();
  assert.equal(result.status, 1, result.stderr);
  assert.deepEqual(readFileSync(output), expected);
  rmSync(output);
  result = run();
  assert.equal(result.status, 0, result.stderr);
  const parsed = JSON.parse(readFileSync(output));
  assert.equal(parsed.games.find(g => g.id === "wikidata:q26791591").name,
    changed.games[0].name);
});
