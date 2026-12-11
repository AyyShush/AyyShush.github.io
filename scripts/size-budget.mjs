// Fails CI if an entry's JavaScript or CSS grows past its budget (gzip sizes, in KB).
// Each HTML entry is measured with everything it loads (scripts, preloaded chunks, styles), so
// shared chunks count against every entry that uses them. Images, audio and fonts are not
// counted: they are lazy, cacheable static assets reviewed in docs/ASSETS.md.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGETS = {
  // The root page hydrates only its BIOS section (React + the shared boot module). The chunks are
  // the same files /desktop/ loads, so the root -> desktop hand-off fetches them once. Measured at
  // 70.6 KB on the first build. Every other Web edition page ships no JavaScript (checked below).
  'index.html': { js: 75, css: 8 },
  'about/index.html': { js: 0, css: 8 },
  // React, the shared content model and the desktop's own apps. Internet Explorer, Messenger,
  // System Properties and My Computer load on first open (lazy chunks, not counted here).
  // Raised from 100 to 110 KB on 6 Dec 2026 for the career content and 14 archive case studies
  // (102.5 KB measured); the text is shared with the Web edition, which ships none of it as JS.
  'desktop/index.html': { js: 110, css: 9 },
  // The archived OldPortfolio.exe adventure (React + content, no window manager).
  'oldportfolio/index.html': { js: 90, css: 6 },
};

let failed = false;
for (const [entry, budget] of Object.entries(BUDGETS)) {
  const html = await readFile(join('dist', entry), 'utf8');
  const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(js|css))"/g)];
  const totals = { js: 0, css: 0 };
  for (const [, path, kind] of new Map(assets.map((m) => [m[1], m])).values()) {
    totals[kind] += gzipSync(await readFile(join('dist', path))).length / 1024;
  }
  for (const kind of ['js', 'css']) {
    const ok = totals[kind] <= budget[kind];
    failed ||= !ok;
    console.log(
      `${ok ? 'ok  ' : 'FAIL'} ${entry} ${kind}: ${totals[kind].toFixed(1)} KB gzip (budget ${budget[kind]} KB)`,
    );
  }
}
process.exit(failed ? 1 : 0);
