import { describe, expect, it } from 'vitest';
import { findRoute, getRoutes, NOT_FOUND } from '../app/routes';
import { parseArticle } from '../lib/frontmatter';
import { profile } from './profile';
import { validateContent } from './validate';

describe('content', () => {
  it('has no validation errors', () => {
    expect(validateContent()).toEqual([]);
  });

  it('does not publish unapproved contact details', () => {
    const text = JSON.stringify(profile);
    expect(text).not.toMatch(/@[a-z0-9-]+\.[a-z]/i); // no email addresses
    expect(profile.contactHref).toBeNull();
    expect(profile.cvHref).toBeNull();
  });
});

describe('routes', () => {
  it('has unique paths ending in a slash', () => {
    const paths = getRoutes().map((r) => r.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const p of paths) expect(p.endsWith('/')).toBe(true);
  });

  it('resolves paths with or without a trailing slash', () => {
    expect(findRoute('/projects/observatory').path).toBe('/projects/observatory/');
    expect(findRoute('/projects/observatory/').path).toBe('/projects/observatory/');
    expect(findRoute('/nope/')).toBe(NOT_FOUND);
  });
});

describe('parseArticle', () => {
  const md = (front: string) => `---\n${front}\n---\nBody`;
  const base = 'title: T\nslug: a-b\ndescription: D\ntype: devlog';

  it('parses valid frontmatter, defaulting to draft', () => {
    const a = parseArticle(md(`${base}\ntags: [x, y]`), 'f.md');
    expect(a).toMatchObject({ slug: 'a-b', tags: ['x', 'y'], draft: true, body: 'Body' });
  });

  it('rejects bad slugs, types and dates', () => {
    expect(() => parseArticle(md(base.replace('a-b', 'A B')), 'f')).toThrow(/slug/);
    expect(() => parseArticle(md(base.replace('devlog', 'rant')), 'f')).toThrow(/type/);
    expect(() => parseArticle(md(`${base}\npublished: 5 May`), 'f')).toThrow(/YYYY-MM-DD/);
  });

  it('requires a published date for non-drafts', () => {
    expect(() => parseArticle(md(`${base}\ndraft: false`), 'f')).toThrow(/published/);
    expect(parseArticle(md(`${base}\ndraft: false\npublished: 2026-12-01`), 'f').draft).toBe(false);
  });
});
