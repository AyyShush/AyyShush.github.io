import { parseArticle } from '../lib/frontmatter';
import type { Article } from './types';

// Files starting with "_" (e.g. the template) are never loaded.
const files = import.meta.glob<string>(['/content/blog/*.md', '!/content/blog/_*.md'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

// Drafts show in dev and in preview builds (VITE_PREVIEW=1), never in production.
const showDrafts = import.meta.env.DEV || import.meta.env.VITE_PREVIEW === '1';

export const articles: Article[] = Object.entries(files)
  .map(([file, source]) => parseArticle(source, file))
  .filter((a) => showDrafts || !a.draft)
  .sort((a, b) => (b.published ?? '').localeCompare(a.published ?? ''));

export const articleBySlug = (slug: string) => articles.find((a) => a.slug === slug);
