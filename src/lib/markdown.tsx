import type { ReactNode } from 'react';
import { isExternal, safeHref } from './url';

/**
 * A deliberately small Markdown subset rendered straight to React elements.
 * No HTML string is ever produced, so raw HTML in a post is displayed as text.
 */

type Block =
  | { kind: 'h'; level: 2 | 3 | 4; text: string }
  | { kind: 'p'; text: string }
  | { kind: 'quote'; text: string }
  | { kind: 'code'; lang: string; text: string }
  | { kind: 'ul' | 'ol'; items: string[] };

export function parseBlocks(src: string): Block[] {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;
  const collect = (test: (l: string) => boolean, strip: (l: string) => string) => {
    const out: string[] = [];
    while (i < lines.length && test(lines[i])) out.push(strip(lines[i++]));
    return out;
  };

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
    } else if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      i++;
      const body = collect(
        (l) => !l.startsWith('```'),
        (l) => l,
      );
      i++; // closing fence
      blocks.push({ kind: 'code', lang, text: body.join('\n') });
    } else if (/^#{1,4} /.test(line)) {
      const hashes = line.indexOf(' ');
      // A single # is the page title, so body headings start at h2.
      const level = Math.min(4, Math.max(2, hashes)) as 2 | 3 | 4;
      blocks.push({ kind: 'h', level, text: line.slice(hashes + 1).trim() });
      i++;
    } else if (/^[-*] /.test(line)) {
      blocks.push({
        kind: 'ul',
        items: collect(
          (l) => /^[-*] /.test(l),
          (l) => l.slice(2),
        ),
      });
    } else if (/^\d+\. /.test(line)) {
      blocks.push({
        kind: 'ol',
        items: collect(
          (l) => /^\d+\. /.test(l),
          (l) => l.replace(/^\d+\. /, ''),
        ),
      });
    } else if (line.startsWith('>')) {
      const text = collect(
        (l) => l.startsWith('>'),
        (l) => l.replace(/^> ?/, ''),
      ).join(' ');
      blocks.push({ kind: 'quote', text });
    } else {
      const text = collect(
        (l) => !!l.trim() && !/^(```|#{1,4} |[-*] |\d+\. |>)/.test(l),
        (l) => l.trim(),
      ).join(' ');
      blocks.push({ kind: 'p', text });
    }
  }
  return blocks;
}

const INLINE = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*]+\*)|(\[[^\]]+\]\([^)\s]+\))/g;

export function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(text.slice(last, idx));
    const tok = m[0];
    const key = idx;
    if (tok.startsWith('`')) out.push(<code key={key}>{tok.slice(1, -1)}</code>);
    else if (tok.startsWith('**')) out.push(<strong key={key}>{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith('*')) out.push(<em key={key}>{tok.slice(1, -1)}</em>);
    else {
      const [, label, href] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(tok) ?? [];
      const safe = safeHref(href ?? '');
      out.push(
        safe ? (
          <a key={key} href={safe} {...(isExternal(safe) ? { rel: 'noopener noreferrer' } : {})}>
            {label}
          </a>
        ) : (
          label
        ),
      );
    }
    last = idx + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source }: { source: string }) {
  return (
    <>
      {parseBlocks(source).map((b, i) => {
        const key = `${b.kind}-${i}`;
        switch (b.kind) {
          case 'h': {
            const H = `h${b.level}` as const;
            return <H key={key}>{renderInline(b.text)}</H>;
          }
          case 'p':
            return <p key={key}>{renderInline(b.text)}</p>;
          case 'quote':
            return <blockquote key={key}>{renderInline(b.text)}</blockquote>;
          case 'code':
            return (
              <pre key={key} data-lang={b.lang || undefined}>
                <code>{b.text}</code>
              </pre>
            );
          default: {
            const L = b.kind;
            return (
              <L key={key}>
                {b.items.map((item, j) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static content, never reordered
                  <li key={j}>{renderInline(item)}</li>
                ))}
              </L>
            );
          }
        }
      })}
    </>
  );
}
