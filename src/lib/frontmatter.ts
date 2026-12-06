import type { Article, ArticleType } from '../content/types';

const TYPES: ArticleType[] = ['case-study', 'deep-dive', 'devlog', 'til'];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

type Raw = Record<string, string | string[] | boolean>;

function parseValue(v: string): string | string[] | boolean {
  if (v === 'true' || v === 'false') return v === 'true';
  if (v.startsWith('[') && v.endsWith(']')) {
    return v
      .slice(1, -1)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return v.replace(/^["'](.*)["']$/, '$1');
}

/** Parses a Markdown file with a flat `key: value` frontmatter block. Throws on invalid metadata. */
export function parseArticle(source: string, file: string): Article {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`${file}: missing frontmatter`);
  const raw: Raw = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const i = line.indexOf(':');
    if (i < 1) throw new Error(`${file}: bad frontmatter line "${line}"`);
    raw[line.slice(0, i).trim()] = parseValue(line.slice(i + 1).trim());
  }
  const str = (k: string, required = true) => {
    const v = raw[k];
    if (v === undefined && !required) return undefined;
    if (typeof v !== 'string' || !v) throw new Error(`${file}: "${k}" must be a non-empty string`);
    return v;
  };
  const list = (k: string) => {
    const v = raw[k] ?? [];
    if (!Array.isArray(v)) throw new Error(`${file}: "${k}" must be a list`);
    return v;
  };
  const date = (k: string) => {
    const v = str(k, false);
    if (v !== undefined && !ISO_DATE.test(v)) throw new Error(`${file}: "${k}" must be YYYY-MM-DD`);
    return v;
  };

  const slug = str('slug') as string;
  if (!SLUG.test(slug)) throw new Error(`${file}: invalid slug "${slug}"`);
  const type = str('type') as ArticleType;
  if (!TYPES.includes(type)) throw new Error(`${file}: unknown type "${type}"`);
  const draft = raw.draft ?? true;
  if (typeof draft !== 'boolean') throw new Error(`${file}: "draft" must be true or false`);
  const published = date('published');
  if (!draft && !published) throw new Error(`${file}: published articles need a "published" date`);

  return {
    title: str('title') as string,
    slug,
    description: str('description') as string,
    published,
    updated: date('updated'),
    tags: list('tags'),
    projectIds: list('projectIds'),
    type,
    draft,
    body: match[2].trim(),
  };
}
