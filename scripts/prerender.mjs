// Writes one static HTML file per Web edition route into dist/, plus 404.html, sitemap.xml and robots.txt.
// The Desktop edition is its own Vite entry (desktop/index.html) and is already in dist/.

import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';
import { fillPage, withScripts } from './page.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const SITE = 'https://ayyshush.dev';
// Same sources Vite used for the bundle (.env files and the shell), so both agree on preview mode.
const isPreview = loadEnv('production', root, 'VITE_').VITE_PREVIEW === '1';

const { articleHref, articles, routes, NOT_FOUND, render, validateContent } = await import(
  join(root, 'dist-ssr/entry-server.js')
);
const problems = validateContent();
if (problems.length) throw new Error(`Content errors:\n${problems.join('\n')}`);

const missing = routes.filter((r) => r.icon && !existsSync(join(dist, r.icon))).map((r) => r.icon);
if (missing.length) throw new Error(`Missing icons: ${missing.join(', ')}`);

const template = await readFile(join(dist, 'index.html'), 'utf8');
if (/<script/i.test(template)) throw new Error('Web edition template must not contain scripts');

// The root page's BIOS script and the chunks it imports, from Vite's build manifest.
const manifestPath = join(dist, '.vite/manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const home = manifest['src/entry-home.tsx'];
if (!home) throw new Error('Missing the src/entry-home.tsx build entry');
if (home.css?.length)
  throw new Error('entry-home must not import CSS (boot.css comes from web.css)');
const homeTags = [
  `<script type="module" src="/${home.file}"></script>`,
  ...(home.imports ?? []).map((k) => `<link rel="modulepreload" href="/${manifest[k].file}" />`),
].join('\n    ');

async function writePage(file, route) {
  await mkdir(dirname(file), { recursive: true });
  const html = fillPage(template, route, render(route));
  await writeFile(file, route.path === '/' ? withScripts(html, homeTags) : html);
}

// Search engines and people are welcome. These AI training crawlers are asked not to crawl.
// robots.txt is a request, not access control.
const AI_CRAWLERS = [
  'GPTBot',
  'ClaudeBot',
  'CCBot',
  'Google-Extended',
  'Applebot-Extended',
  'Bytespider',
  'meta-externalagent',
];
const sitemapPaths = [...routes.map((r) => r.path), '/desktop/'];

// Pages of the original site keep working: each old URL forwards to its new home (no script).
export const REDIRECTS = {
  'indexold.html': '/oldportfolio/',
  'indexcontent.html': '/oldportfolio/',
  'youtoobhome.html': '/desktop/#youtoob',
  'youtoobvideo.html': '/desktop/#youtoob',
};
const redirectPage = (to) =>
  `<!doctype html>\n<html lang="en-GB"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'"><meta http-equiv="refresh" content="0; url=${to}"><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}${to.split('#')[0]}"><title>Moved</title></head><body><p>This page has moved to <a href="${to}">${to}</a>.</p></body></html>\n`;

const xml = (v) => v.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);
const feedItems = articles
  .filter((a) => a.published)
  .map(
    (a) =>
      `  <item><title>${xml(a.title)}</title><link>${SITE}${articleHref(a.slug)}</link><guid>${SITE}${articleHref(a.slug)}</guid><pubDate>${new Date(`${a.published}T00:00:00Z`).toUTCString()}</pubDate><description>${xml(a.description)}</description></item>`,
  );
const rss = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>\n  <title>Aayush Shukla: DevBlog</title><link>${SITE}/blog/</link><description>Development logs, deep dives and case studies.</description><language>en-gb</language>\n${feedItems.join('\n')}\n</channel></rss>\n`;

await Promise.all([
  ...(feedItems.length ? [writeFile(join(dist, 'rss.xml'), rss)] : []),
  ...routes.map((r) => writePage(join(dist, r.path, 'index.html'), r)),
  writePage(join(dist, '404.html'), NOT_FOUND),
  ...Object.entries(REDIRECTS).map(([from, to]) => writeFile(join(dist, from), redirectPage(to))),
  writeFile(
    join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapPaths
      .map((p) => `  <url><loc>${SITE}${p}</loc></url>`)
      .join('\n')}\n</urlset>\n`,
  ),
  writeFile(
    join(dist, 'robots.txt'),
    `${AI_CRAWLERS.map((ua) => `User-agent: ${ua}\nDisallow: /`).join('\n\n')}\n\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
  ),
]);

// Preview deployments must never compete with the real site in search results.
if (isPreview) {
  await writeFile(join(dist, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n');
  await writeFile(join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  await rm(join(dist, 'CNAME'), { force: true });
}

await rm(join(root, 'dist-ssr'), { recursive: true, force: true });
await rm(join(dist, '.vite'), { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + 404.html`);
