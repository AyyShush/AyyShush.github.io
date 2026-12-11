/** Only http(s), mailto and site-relative links are rendered. Anything else becomes plain text. */
export function safeHref(href: string): string | null {
  if (Array.from(href).some((c) => c.charCodeAt(0) <= 32 || c.charCodeAt(0) === 127 || c === '\\'))
    return null;
  if (/^\/(?![/\\])/.test(href)) return href;
  if (href.startsWith('#')) return href;
  try {
    const url = new URL(href);
    if (url.username || url.password) return null;
    return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export const isExternal = (href: string) => /^https?:/.test(href);
