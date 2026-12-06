// Fills the Web edition HTML template for one route. Used by the prerender script and the dev server.
const NAME = 'Aayush Shukla';

const esc = (s) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

export function fillPage(template, route, appHtml) {
  const title = route.path === '/' ? route.title : `${route.title} · ${NAME}`;
  return template
    .replaceAll('%TITLE%', () => esc(title))
    .replaceAll('%DESCRIPTION%', () => esc(route.description))
    .replaceAll('%PATH%', route.noindex ? '/' : route.path)
    .replace('%ROBOTS%', route.noindex ? 'noindex' : 'index, follow')
    .replace('<!--app-->', () => appHtml);
}

/**
 * Adds the root page's BIOS script. Only "/" carries a script: its CSP allows same-origin
 * scripts, every other Web edition page keeps script-src 'none'.
 */
export function withScripts(html, tags) {
  if (!html.includes("script-src 'none'")) throw new Error('Expected the Web edition CSP');
  return html
    .replace("script-src 'none'", "script-src 'self'")
    .replace('</head>', `${tags}\n  </head>`);
}
