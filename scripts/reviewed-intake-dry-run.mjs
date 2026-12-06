#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const scope = 'OFFLINE_STRUCTURAL_SCREEN_NOT_SOURCE_OR_RELEASE_VERIFICATION';
const root = fileURLToPath(new URL('../', import.meta.url));
const allowedStatuses = new Set(['structurally-ready', 'blocked', 'conflict']);
const count = n => Number.isSafeInteger(n) && n >= 0;

// Only publish structural counts and row indices, never raw error text, IDs,
// conflict keys, input records or arbitrary fields from the child report.
export function summarizeScreen(report, exitCode) {
  const invalid = () => { throw new Error('Invalid or inconsistent screening result'); };
  if (![0, 2].includes(exitCode) || report?.scope !== scope ||
      !count(report.baseCount) || !count(report.proposedCount) ||
      !Array.isArray(report.rows) || report.rows.length < 1 || report.rows.length > 50 ||
      !Array.isArray(report.readyIndices)) invalid();
  const rows = report.rows.map((row, index) => {
    if (row?.index !== index || !allowedStatuses.has(row.status)) invalid();
    return { index, status: row.status };
  });
  const readyIndices = rows.filter(row => row.status === 'structurally-ready').map(row => row.index);
  if (report.readyIndices.length !== readyIndices.length ||
      readyIndices.some((index, i) => report.readyIndices[i] !== index) ||
      report.proposedCount !== report.baseCount + readyIndices.length ||
      exitCode !== (readyIndices.length === rows.length ? 0 : 2)) invalid();
  return { scope, exitCode, baseCount: report.baseCount, proposedCount: report.proposedCount,
    readyIndices, rows };
}

export function checkedInput(repoRoot, path, kind) {
  const pattern = kind === 'base'
    ? /^examples\/catalog\.[a-z0-9.-]+\.real\.json$/
    : /^examples\/reviewed-[a-z0-9.-]+\.json$/;
  if (typeof path !== 'string' || path.length > 160 || path.trim() !== path || !pattern.test(path))
    throw new Error('Expected a checked-in example JSON path');
  const expected = resolve(repoRoot, path);
  if (realpathSync(expected) !== expected) throw new Error('Input must not be a symlink');
  return expected;
}

function main() {
  const args = process.argv.slice(2);
  if (args.length !== 2) throw new Error('Expected BASE and REVIEWED_BATCH paths');
  const base = checkedInput(root, args[0], 'base');
  const batch = checkedInput(root, args[1], 'batch');
  const child = spawnSync(process.execPath, [join(root, 'scripts/screen-reviewed-batch.mjs'), base, batch], {
    cwd: root, encoding: 'utf8', timeout: 30000, maxBuffer: 4 * 1024 * 1024
  });
  if (child.error || child.signal || ![0, 2].includes(child.status))
    throw new Error('Screening failed or exceeded its execution budget');
  const summary = summarizeScreen(JSON.parse(child.stdout), child.status);
  console.log(JSON.stringify(summary, null, 2));
  process.exitCode = child.status;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { main(); } catch {
    // Never echo unreviewed content or a child error message into Actions logs.
    console.error('Reviewed intake dry run failed; no report is publishable');
    process.exitCode = 1;
  }
}
