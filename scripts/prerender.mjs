// Writes one static HTML file per route into dist/, plus 404.html, sitemap.xml and robots.txt.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const SITE = 'https://ayyshush.dev';
const NAME = 'Aayush Shukla';

const { getRoutes, NOT_FOUND, render, validateContent } = await import(
  join(root, 'dist-ssr/entry-server.js')
);
const problems = validateContent();
if (problems.length) throw new Error(`Content errors:\n${problems.join('\n')}`);
const template = await readFile(join(dist, 'index.html'), 'utf8');

const esc = (s) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

// Web edition pages ship no JavaScript; only the desktop keeps the module script.
const withoutScripts = (html) =>
  html
    .replace(/<script type="module"[^>]*><\/script>\s*/g, '')
    .replace(/<link rel="modulepreload"[^>]*>\s*/g, '');

function page(route) {
  const title = route.path === '/' ? route.title : `${route.title} · ${NAME}`;
  return (route.edition === 'desktop' ? template : withoutScripts(template))
    .replaceAll('%TITLE%', esc(title))
    .replaceAll('%DESCRIPTION%', esc(route.description))
    .replaceAll('%PATH%', route.path === '/404.html' ? '/' : route.path)
    .replace('<!--app-->', render(route));
}

const routes = getRoutes();
const seen = new Set();
for (const route of routes) {
  if (seen.has(route.path)) throw new Error(`Duplicate route ${route.path}`);
  seen.add(route.path);
  const file = join(dist, route.path, 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, page(route));
}
await writeFile(
  join(dist, '404.html'),
  page(NOT_FOUND).replace(
    '<link rel="canonical"',
    '<meta name="robots" content="noindex" /><link rel="canonical"',
  ),
);

await writeFile(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .map((r) => `  <url><loc>${SITE}${r.path}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
);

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
await writeFile(
  join(dist, 'robots.txt'),
  `${AI_CRAWLERS.map((ua) => `User-agent: ${ua}\nDisallow: /`).join('\n\n')}\n\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
);

await rm(join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + 404.html`);
