import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile, truncate } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readBoundedJson } from "../scripts/read-bounded-json.mjs";

test("bounded JSON reader counts UTF-8 bytes and accepts the exact limit", async t => {
  const dir = await mkdtemp(join(tmpdir(), "playmancer-screen-"));
  t.after(() => rm(dir, { recursive:true, force:true }));
  const file = join(dir, "input.json");
  const input = JSON.stringify({ title:"Бранте" });
  await writeFile(file, input);
  const length = Buffer.byteLength(input);
  assert.deepEqual(await readBoundedJson(file,length,"Receipt"), { title:"Бранте" });
  await assert.rejects(readBoundedJson(file,length-1,"Receipt"), /Receipt exceeds .* byte limit/);
});

test("bounded JSON reader fails closed before parsing oversized input", async t => {
  const dir = await mkdtemp(join(tmpdir(), "playmancer-screen-"));
  t.after(() => rm(dir, { recursive:true, force:true }));
  const file = join(dir, "input.json");
  await writeFile(file,"{");
  await truncate(file,1025);
  await assert.rejects(readBoundedJson(file,1024,"Base"), /Base exceeds 1024 byte limit/);
  await writeFile(file,Buffer.from([0x22,0xff,0x22]));
  await assert.rejects(readBoundedJson(file,1024,"Base"), /valid UTF-8 JSON/);
  await writeFile(file,"{");
  await assert.rejects(readBoundedJson(file,1024,"Base"), /valid UTF-8 JSON/);
  await assert.rejects(readBoundedJson(dir,1024,"Base"), /regular file/);
});
