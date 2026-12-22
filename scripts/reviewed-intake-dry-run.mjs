#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { readBoundedJson } from './read-bounded-json.mjs';
import { appendReviewedMixedStore } from './import-reviewed-mixed.mjs';
import { MAX_SCREEN_ROWS, MAX_SCREEN_BASE_BYTES, MAX_SCREEN_BATCH_BYTES } from './screen-reviewed-batch.mjs';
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


// Scheduled checks follow the latest numbered checked-in intake, never an
// older batch as a fallback. This is structural replay, not source approval.
export async function selectLatestIntakePair(repoRoot) {
  const names = await readdir(join(repoRoot, 'examples'));
  const receipts = names.map(name => ({
    name, match: /^reviewed-mixed-batch-([1-9]\d*)-(\d{4}-\d{2}-\d{2})\.json$/.exec(name)
  })).filter(item => item.match);
  if (!receipts.length) throw new Error('No numbered reviewed intake');
  const latest = Math.max(...receipts.map(item => Number(item.match[1])));
  const newest = receipts.filter(item => Number(item.match[1]) === latest);
  if (!Number.isSafeInteger(latest) || latest > 2000 || newest.length !== 1)
    throw new Error('Ambiguous or oversized latest intake');
  const readExample = (path, kind) => readBoundedJson(checkedInput(repoRoot, path, kind),
    kind === 'base' ? MAX_SCREEN_BASE_BYTES : MAX_SCREEN_BATCH_BYTES, kind);
  const batchPath = 'examples/' + newest[0].name;
  const targetPath = 'examples/catalog.multistore-' + latest + '.real.json';
  const batch = await readExample(batchPath, 'batch');
  const target = await readExample(targetPath, 'base');
  if (batch?.reviewedAt !== newest[0].match[2] ||
      !Array.isArray(batch.games) || batch.games.length < 1 ||
      batch.games.length > MAX_SCREEN_ROWS || target?.snapshotId !== batch.snapshotId ||
      !Array.isArray(target.games) || target.games.length !== latest)
    throw new Error('Latest receipt and catalog disagree');
  const baseCount = latest - batch.games.length;
  const pattern = new RegExp('^catalog\\.multistore-' + baseCount + '(?:-[a-z0-9-]+)?\\.real\\.json$');
  const candidates = names.filter(name => pattern.test(name)).sort();
  if (baseCount < 1 || !candidates.length || candidates.length > 8)
    throw new Error('Missing or ambiguous predecessor candidates');
  const matches = [];
  for (const name of candidates) {
    const path = 'examples/' + name;
    const base = await readExample(path, 'base');
    let projected;
    try {
      projected = appendReviewedMixedStore(base, batch);
    } catch {
      continue;
    }
    // Require the complete deterministic projection, including the historical
    // games and provenance, rather than a count-only match.
    if (base.games.length === baseCount && JSON.stringify(projected) === JSON.stringify(target))
      matches.push(path);
  }
  if (matches.length !== 1) throw new Error('No unique reproducible predecessor for latest intake');
  return { base: matches[0], batch: batchPath, baseCount, proposedCount: latest };
}

async function main() {
  const args = process.argv.slice(2);
  const latest = args.length === 1 && args[0] === '--latest' ? await selectLatestIntakePair(root) : null;
  if (!latest && args.length !== 2) throw new Error('Expected BASE and REVIEWED_BATCH paths or --latest');
  const base = checkedInput(root, latest?.base ?? args[0], 'base');
  const batch = checkedInput(root, latest?.batch ?? args[1], 'batch');
  const child = spawnSync(process.execPath, [join(root, 'scripts/screen-reviewed-batch.mjs'), base, batch], {
    cwd: root, encoding: 'utf8', timeout: 30000, maxBuffer: 4 * 1024 * 1024
  });
  if (child.error || child.signal || ![0, 2].includes(child.status))
    throw new Error('Screening failed or exceeded its execution budget');
  const summary = summarizeScreen(JSON.parse(child.stdout), child.status);
  if (latest && (summary.exitCode !== 0 || summary.baseCount !== latest.baseCount ||
      summary.proposedCount !== latest.proposedCount)) throw new Error('Latest intake screen disagrees with checked-in projection');
  console.log(JSON.stringify(summary, null, 2));
  process.exitCode = child.status;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(() => {
    // Never echo unreviewed content or a child error message into Actions logs.
    console.error('Reviewed intake dry run failed; no report is publishable');
    process.exitCode = 1;
  });
}
