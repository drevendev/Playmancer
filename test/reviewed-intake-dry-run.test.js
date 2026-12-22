import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, symlinkSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { summarizeScreen, checkedInput, selectLatestIntakePair } from '../scripts/reviewed-intake-dry-run.mjs';
const scope = 'OFFLINE_STRUCTURAL_SCREEN_NOT_SOURCE_OR_RELEASE_VERIFICATION';
const report = { scope, baseCount: 74, proposedCount: 75, readyIndices: [0], rows: [
  { index: 0, status: 'structurally-ready', id: 'private-marker' },
  { index: 1, status: 'blocked', reason: 'private-marker' },
  { index: 2, status: 'conflict', conflicts: ['private-marker'] }
], privateNote: 'private-marker' };

test('retain mixed status and row indices without raw fields', () => {
  const summary = summarizeScreen(report, 2);
  assert.deepEqual(summary, { scope, exitCode: 2, baseCount: 74, proposedCount: 75,
    readyIndices: [0], rows: [{index: 0, status: 'structurally-ready'},
      {index: 1, status: 'blocked'}, {index: 2, status: 'conflict'}] });
  assert.ok(!JSON.stringify(summary).includes('private-marker'));
  assert.equal(summarizeScreen({...report, rows: [report.rows[0]]}, 0).exitCode, 0);
});
test('fail closed for inconsistent or invalid reports', () => {
  for (const [bad, code] of [[report, 1], [report, 0], [null, 2],
    [{...report, scope: 'published'}, 2], [{...report, proposedCount: 76}, 2],
    [{...report, readyIndices: [1]}, 2], [{...report, readyIndices: [0, 0]}, 2],
    [{...report, rows: [{index: 1, status: 'blocked'}]}, 2],
    [{...report, rows: [{index: 0, status: 'unknown'}]}, 2],
    [{...report, rows: []}, 2], [{...report, rows: Array(51).fill(report.rows[0])}, 2]])
    assert.throws(() => summarizeScreen(bad, code));
});
test('accept only existing example input paths and reject traversal and symlinks', t => {
  const root = mkdtempSync(join(tmpdir(), 'playmancer-dry-run-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  mkdirSync(join(root, 'examples'));
  const path = 'examples/catalog.multistore-74.real.json';
  writeFileSync(join(root, path), '{}');
  assert.equal(checkedInput(root, path, 'base'), join(root, path));
  symlinkSync(join(root, path), join(root, 'examples/reviewed-link.json'));
  for (const invalid of ['../catalog.real.json', 'examples/../catalog.real.json',
    'examples/catalog.foo.real.json;echo x', '/tmp/catalog.real.json',
    'examples/reviewed-link.json', 'examples/reviewed-absent.json'])
    assert.throws(() => checkedInput(root, invalid, 'batch'));
});
test('real CLI preserves ready, replay and invalid exit status without raw input', () => {
  const cli = fileURLToPath(new URL('../scripts/reviewed-intake-dry-run.mjs', import.meta.url));
  const batch = 'examples/reviewed-mixed-batch-2026-11-29.json';
  const run = base => spawnSync(process.execPath, [cli, base, batch], {
    encoding: 'utf8', timeout: 35000
  });
  const ready = run('examples/catalog.multistore-74.real.json');
  assert.equal(ready.status, 0, ready.stderr);
  assert.deepEqual(JSON.parse(ready.stdout).readyIndices, [0,1,2,3]);
  assert.equal(JSON.parse(ready.stdout).proposedCount, 78);
  const replay = run('examples/catalog.multistore-129.real.json');
  assert.equal(replay.status, 2, replay.stderr);
  assert.deepEqual(JSON.parse(replay.stdout).readyIndices, []);
  assert.equal(JSON.parse(replay.stdout).proposedCount, 129);
  assert.ok(JSON.parse(replay.stdout).rows.every(row => row.status === 'blocked'));
  assert.ok(!replay.stdout.includes('reason'));
  const invalid = run('examples/catalog.multistore-78.real.json');
  assert.equal(invalid.status, 1);
  assert.equal(invalid.stdout, '');
});

test('latest intake proves a unique predecessor and never falls back to older data', async t => {
  const root = mkdtempSync(join(tmpdir(), 'playmancer-latest-intake-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  mkdirSync(join(root, 'examples'));
  const files = ['catalog.multistore-194.real.json', 'catalog.multistore-195.real.json',
    'reviewed-mixed-batch-195-2026-12-22.json'];
  for (const name of files)
    copyFileSync(new URL('../examples/' + name, import.meta.url), join(root, 'examples', name));
  const pair = {base: 'examples/' + files[0], batch: 'examples/' + files[2],
    baseCount: 194, proposedCount: 195};
  writeFileSync(join(root, 'examples/reviewed-mixed-batch-2026-11-29.json'), '{}');
  assert.deepEqual(await selectLatestIntakePair(root), pair);
  const target = join(root, 'examples', files[1]);
  const original = readFileSync(target, 'utf8');
  const changed = JSON.parse(original);
  changed.games[0].name += ' altered';
  writeFileSync(target, JSON.stringify(changed));
  await assert.rejects(selectLatestIntakePair(root), /unique reproducible predecessor/);
  writeFileSync(target, original);
  const extraBase = join(root, 'examples/catalog.multistore-194-copy.real.json');
  copyFileSync(join(root, 'examples', files[0]), extraBase);
  await assert.rejects(selectLatestIntakePair(root), /unique reproducible predecessor/);
  rmSync(extraBase);
  const duplicate = join(root, 'examples/reviewed-mixed-batch-195-2026-12-23.json');
  copyFileSync(join(root, 'examples', files[2]), duplicate);
  await assert.rejects(selectLatestIntakePair(root), /Ambiguous/);
  rmSync(duplicate);
  const newer = join(root, 'examples/reviewed-mixed-batch-196-2026-12-23.json');
  writeFileSync(newer, '{}');
  await assert.rejects(selectLatestIntakePair(root));
  rmSync(newer);
  assert.deepEqual(await selectLatestIntakePair(root), pair);
});

test('latest CLI screens the current numbered intake without publishing', async () => {
  const repo = fileURLToPath(new URL('../', import.meta.url)).replace(/\/$/, '');
  const pair = await selectLatestIntakePair(repo);
  const cli = fileURLToPath(new URL('../scripts/reviewed-intake-dry-run.mjs', import.meta.url));
  const run = spawnSync(process.execPath, [cli, '--latest'], {encoding: 'utf8', timeout: 35000});
  assert.equal(run.status, 0, run.stderr);
  const summary = JSON.parse(run.stdout);
  assert.equal(summary.baseCount, pair.baseCount);
  assert.equal(summary.proposedCount, pair.proposedCount);
  assert.equal(summary.readyIndices.length, pair.proposedCount - pair.baseCount);
  assert.ok(summary.rows.every(row => Object.keys(row).sort().join(',') === 'index,status'));
});

test('workflow dispatch defaults to latest; explicit historical pair is opt-in and partial pairs fail', async t => {
  const repo = fileURLToPath(new URL('../', import.meta.url)).replace(/\/$/, '');
  const pair = await selectLatestIntakePair(repo);
  const workflow = readFileSync(new URL('../.github/workflows/reviewed-intake-dry-run.yml', import.meta.url), 'utf8');
  assert.match(workflow, /base:\n[^\n]*description:[^\n]*\n\s*required: false\n\s*default: ''/);
  assert.match(workflow, /batch:\n[^\n]*description:[^\n]*\n\s*required: false\n\s*default: ''/);
  assert.ok(workflow.includes("inputs.base || ''") && workflow.includes("inputs.batch || ''"));
  const marker = '      - name: Capture structural report and preserve exit semantics\n';
  assert.equal(workflow.split(marker).length, 2);
  const step = workflow.split(marker)[1].split('      - uses: actions/upload-artifact@v4')[0];
  const shell = step.split('        run: |\n')[1].trimEnd().split('\n').map(line => line.slice(10)).join('\n');
  const root = mkdtempSync(join(tmpdir(), 'playmancer-dispatch-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  const historicalBase = 'examples/catalog.multistore-74.real.json';
  const historicalBatch = 'examples/reviewed-mixed-batch-2026-11-29.json';
  for (const [event, base, batch, expected] of [
    ['workflow_dispatch', '', '', pair.proposedCount],
    ['workflow_dispatch', historicalBase, historicalBatch, 78],
    ['workflow_dispatch', historicalBase, '', null],
    ['workflow_dispatch', '', historicalBatch, null],
    ['schedule', historicalBase, historicalBatch, pair.proposedCount],
    ['pull_request', '', '', pair.proposedCount]
  ]) {
    const dir = mkdtempSync(join(root, 'case-'));
    const output = join(dir, 'reviewed-intake-report.json');
    const run = spawnSync('bash', ['-e', '-o', 'pipefail', '-c', shell], {
      cwd: repo, encoding: 'utf8', timeout: 35000,
      env: {...process.env, EVENT_NAME: event, BASE: base, BATCH: batch,
        RUNNER_TEMP: dir, GITHUB_STEP_SUMMARY: join(dir, 'summary.md')}
    });
    if (expected === null) {
      assert.equal(run.status, 1, run.stderr);
      assert.throws(() => readFileSync(output), {code: 'ENOENT'});
    } else {
      assert.equal(run.status, 0, run.stderr);
      const summary = JSON.parse(readFileSync(output, 'utf8'));
      assert.equal(summary.proposedCount, expected);
      assert.equal(summary.exitCode, 0);
      assert.ok(summary.rows.every(row => Object.keys(row).sort().join(',') === 'index,status'));
    }
  }
});
