// Job: print the built app's size after "npm run build". Uses only Node's standard library.
// Fails (exit 1) if total JavaScript is over the 300 KB gzip budget. Fonts and data are
// counted separately.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGET_KB = 300;
const kb = (bytes) => (bytes / 1024).toFixed(1);

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);
}

const assets = walk(join('dist', 'assets'));
if (assets.length === 0) {
  console.log('No build found. Run "npm run build" first.');
  process.exit(1);
}

let jsTotal = 0;
for (const file of assets.filter((f) => f.endsWith('.js'))) {
  const gz = gzipSync(readFileSync(file)).length;
  jsTotal += gz;
  console.log(`JS   ${kb(gz).padStart(7)} KB gzip  ${file}`);
}
const total = (files) => files.reduce((sum, f) => sum + statSync(f).size, 0);
console.log(`CSS  ${kb(total(assets.filter((f) => f.endsWith('.css')))).padStart(7)} KB raw`);
console.log(`Fonts ${kb(total(assets.filter((f) => f.endsWith('.woff2')))).padStart(6)} KB raw (not in budget)`);
console.log(`Data ${kb(total(walk(join('dist', 'data')))).padStart(7)} KB raw (not in budget)`);

const ok = jsTotal / 1024 <= BUDGET_KB;
console.log(`JS total: ${kb(jsTotal)} KB gzip, budget ${BUDGET_KB} KB: ${ok ? 'OK' : 'OVER'}`);
process.exit(ok ? 0 : 1);