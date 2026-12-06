// Fails CI if the shipped JavaScript or CSS grows past the budget (gzip sizes, in KB).
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

// The Web edition ships no JS; this budget covers the Desktop edition (React included).
const BUDGET_KB = { js: 90, css: 12 };
const dir = 'dist/assets';
const totals = { js: 0, css: 0 };

for (const f of await readdir(dir)) {
  const kb = gzipSync(await readFile(join(dir, f))).length / 1024;
  if (f.endsWith('.css')) totals.css += kb;
  else if (f.endsWith('.js')) totals.js += kb;
}

let failed = false;
for (const [k, kb] of Object.entries(totals)) {
  const ok = kb <= BUDGET_KB[k];
  failed ||= !ok;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${k}: ${kb.toFixed(1)} KB gzip (budget ${BUDGET_KB[k]} KB)`);
}
process.exit(failed ? 1 : 0);
