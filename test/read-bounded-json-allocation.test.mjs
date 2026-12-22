import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, appendFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readBoundedJson } from '../scripts/read-bounded-json.mjs';

// The allocation hook runs after the actual opened-file stat and before its
// first read. This deterministically exercises file growth without sleeps.
function fixture(t, contents, onFirstAllocation) {
  const dir = mkdtempSync(join(tmpdir(), 'playmancer-bounded-reader-'));
  t.after(() => rmSync(dir, {recursive:true, force:true}));
  const path = join(dir, 'input.json');
  writeFileSync(path, contents);
  const sizes = [];
  const allocate = Buffer.alloc;
  t.mock.method(Buffer, 'alloc', function(size, ...args) {
    sizes.push(size);
    if (sizes.length === 1) onFirstAllocation?.(path);
    return allocate.call(Buffer, size, ...args);
  });
  return {path, sizes};
}

test('small JSON allocates only its actual bytes and a probe', async t => {
  const value = {title:'Игры'};
  const data = JSON.stringify(value);
  const {path, sizes} = fixture(t, data);
  assert.deepEqual(await readBoundedJson(path, 8 * 1024 * 1024, 'Input'), value);
  assert.deepEqual(sizes, [Buffer.byteLength(data) + 1]);
});

test('growth after stat remains readable at the exact byte cap', async t => {
  const data = '{"title":"';
  const suffix = 'x'.repeat(5000) + '"}';
  const cap = Buffer.byteLength(data + suffix);
  const {path, sizes} = fixture(t, data, p => appendFileSync(p, suffix));
  assert.deepEqual(await readBoundedJson(path, cap, 'Input'), {title:'x'.repeat(5000)});
  assert.ok(sizes.length > 1);
  assert.ok(sizes.every(size => size <= cap + 1));
});

test('growth after stat cannot consume more than the cap plus one byte', async t => {
  const {path, sizes} = fixture(t, '{}', p => appendFileSync(p, ' '.repeat(10000)));
  await assert.rejects(readBoundedJson(path, 64, 'Input'), /exceeds 64 byte limit/);
  assert.equal(sizes.at(-1), 65);
  assert.ok(sizes.every(size => size <= 65));
});

test('rejects initial oversize before allocating input bytes', async t => {
  const {path, sizes} = fixture(t, '{} ');
  await assert.rejects(readBoundedJson(path, 2, 'Input'), /exceeds 2 byte limit/);
  assert.deepEqual(sizes, []);
});

test('rejects invalid UTF-8 even when the file is within the limit', async t => {
  const {path} = fixture(t, Buffer.from([0x22, 0xff, 0x22]));
  await assert.rejects(readBoundedJson(path, 3, 'Input'), /valid UTF-8 JSON/);
});

test('rejects nonregular files', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'playmancer-bounded-dir-'));
  t.after(() => rmSync(dir, {recursive:true, force:true}));
  await assert.rejects(readBoundedJson(dir, 64, 'Input'), /regular file/);
});
