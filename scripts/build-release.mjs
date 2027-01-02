/** Production package: keep the genre ranker intact; add independent player tools. */
import { readFile, writeFile, mkdir, mkdtemp, rename, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { buildObservationPage, linkObservationExplorer, readReleaseObservations } from './build-observations.mjs';
import { addBasketLibrary, BASKET_LIBRARY_CSS } from './build-basket-library.mjs';
import { appendToSealedStylesheet } from './stylesheet-integrity.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
const candidates = new Map([['--candidate-30', 30], ['--candidate-31', 31], ['--candidate-35', 35], ['--candidate-51', 51], ['--candidate-54', 54], ['--candidate-58', 58], ['--candidate-62', 62], ['--candidate-66', 66], ['--candidate-70', 70], ['--candidate-74', 74], ['--candidate-78', 78], ['--candidate-84', 84], ['--candidate-87', 87], ['--candidate-90', 90], ['--candidate-95', 95], ['--candidate-101', 101], ['--candidate-104', 104], ['--candidate-107', 107], ['--candidate-110', 110], ['--candidate-112', 112], ['--candidate-115', 115], ['--candidate-116', 116], ['--candidate-119', 119], ['--candidate-121', 121], ['--candidate-122', 122], ['--candidate-125', 125], ['--candidate-127', 127], ['--candidate-127-cyrillic', '127-cyrillic'], ['--candidate-129', 129], ['--candidate-131', 131], ['--candidate-133', 133], ['--candidate-134', 134], ['--candidate-135', 135], ['--candidate-137', 137], ['--candidate-138', 138], ['--candidate-140', 140], ['--candidate-142', 142], ['--candidate-144', 144], ['--candidate-146', 146], ['--candidate-148', 148], ['--candidate-150', 150], ['--candidate-151', 151], ['--candidate-152', 152], ['--candidate-155', 155], ['--candidate-156', 156], ['--candidate-157', 157], ['--candidate-158', 158], ['--candidate-159', 159], ['--candidate-161', 161], ['--candidate-162', 162], ['--candidate-166', 166], ['--candidate-168', 168], ['--candidate-171', 171], ['--candidate-174', 174], ['--candidate-175', 175], ['--candidate-177', 177], ['--candidate-178', 178], ['--candidate-181', 181], ['--candidate-182', 182], ['--candidate-183', 183], ['--candidate-185', 185], ['--candidate-186', 186], ['--candidate-187', 187], ['--candidate-189', 189], ['--candidate-190', 190], ['--candidate-191', 191], ['--candidate-192', 192], ['--candidate-194', 194], ['--candidate-195', 195], ['--candidate-196', 196], ['--candidate-198', 198], ['--candidate-200', 200], ['--candidate-201', 201], ['--candidate-203', 203], ['--candidate-204', 204], ['--candidate-206', 206], ['--candidate-207', 207], ['--candidate-208', 208], ['--candidate-209', 209], ['--candidate-210', 210], ['--candidate-212', 212], ['--candidate-213', 213], ['--candidate-214', 214], ['--candidate-216', 216], ['--candidate-218', 218], ['--candidate-220', 220], ['--candidate-221', 221], ['--candidate-223', 223], ['--candidate-225', 225], ['--candidate-235', 235], ['--candidate-241', 241], ['--candidate-246', 246], ['--candidate-249', 249], ['--candidate-252', 252], ['--candidate-256', 256], ['--candidate-260', 260], ['--candidate-264', 264], ['--candidate-267', 267]]);
if (args.length > 2 || (args.length === 2 && !candidates.has(args[1])) || args[0]?.startsWith('-'))
  throw new Error('Usage: node scripts/build-release.mjs [output-directory [--candidate-30|--candidate-31|--candidate-35|--candidate-51|--candidate-54|--candidate-58|--candidate-62|--candidate-66|--candidate-70|--candidate-74|--candidate-78|--candidate-84|--candidate-87|--candidate-90|--candidate-95|--candidate-101|--candidate-104|--candidate-107|--candidate-110|--candidate-112|--candidate-115|--candidate-116|--candidate-119|--candidate-121|--candidate-122|--candidate-125|--candidate-127|--candidate-127-cyrillic|--candidate-129|--candidate-131|--candidate-133|--candidate-134|--candidate-135|--candidate-137|--candidate-138|--candidate-140|--candidate-142|--candidate-144|--candidate-146|--candidate-148|--candidate-150|--candidate-151|--candidate-152|--candidate-155|--candidate-156|--candidate-157|--candidate-158|--candidate-159|--candidate-161|--candidate-162|--candidate-166|--candidate-168|--candidate-171|--candidate-174|--candidate-175|--candidate-177|--candidate-178|--candidate-181|--candidate-182|--candidate-183|--candidate-185|--candidate-186|--candidate-187|--candidate-189|--candidate-190|--candidate-191|--candidate-192|--candidate-194|--candidate-195|--candidate-196|--candidate-198|--candidate-200|--candidate-201|--candidate-203|--candidate-204|--candidate-206|--candidate-207|--candidate-208|--candidate-209|--candidate-210|--candidate-212|--candidate-213|--candidate-214|--candidate-216|--candidate-218|--candidate-220|--candidate-221|--candidate-223|--candidate-225|--candidate-235|--candidate-241|--candidate-246|--candidate-249|--candidate-252|--candidate-256|--candidate-260|--candidate-264|--candidate-267]]');
const output = resolve(args[0] ?? join(root, '_site'));
const catalogPath = join(root, `examples/catalog.multistore-${candidates.get(args[1]) ?? 264}.real.json`);
const bytes = await readFile(catalogPath);
const revision = process.env.PLAYMANCER_REVISION ?? process.env.GITHUB_SHA ?? 'unpublished';
// All source/bundle validation happens before touching a previous release.
const catalog = JSON.parse(bytes);
const explorer = await buildObservationPage(root, catalog, bytes, revision);
if (explorer === null) throw new Error('Production catalog has no approved observation binding');
const inlineFacts = await readReleaseObservations(root, catalog, bytes);
if (inlineFacts === null) throw new Error('Production catalog has no approved inline observation binding');
const stage = await mkdtemp(join(tmpdir(), 'playmancer-release-'));
const pending = [];
try {
  execFileSync(process.execPath, [join(root, 'scripts/build-demo.mjs'), stage, '--catalog', catalogPath], { stdio: 'inherit' });
  const index = await addBasketLibrary(root, linkObservationExplorer(await readFile(join(stage, 'index.html'), 'utf8'), inlineFacts));
  await writeFile(join(stage, 'index.html'), index);
  // Release-only basket styles must be covered by the same terminal digest.
  await writeFile(join(stage, 'player.css'),
    appendToSealedStylesheet(await readFile(join(stage, 'player.css'), 'utf8'), BASKET_LIBRARY_CSS));
  await writeFile(join(stage, 'observations.html'), explorer);
  await mkdir(output, { recursive: true });
  // Write every pending file first; replace the entry document last.
  const files = ['player.css', 'bridge-worker.js', 'observations.html', '.nojekyll', 'index.html'];
  for (const name of files) {
    const temporary = join(output, `.${name}.${process.pid}.tmp`); pending.push(temporary);
    await writeFile(temporary, await readFile(join(stage, name)));
  }
  for (let i = 0; i < files.length; i++) await rename(pending[i], join(output, files[i]));
  console.log(`Production release includes ${Buffer.byteLength(explorer)} bytes of independently versioned observation UI and a local basket library`);
} finally {
  for (const path of pending) await rm(path, { force: true });
  await rm(stage, { recursive: true, force: true });
}
