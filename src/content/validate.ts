import { safeHref } from '../lib/url';
import { articles } from './blog';
import { experience, services } from './profile';
import { projects } from './projects';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Returns a list of problems with the public content. The build fails if any are found. */
export function validateContent(): string[] {
  const errors: string[] = [];
  const dupes = (kind: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) errors.push(`Duplicate ${kind} "${id}"`);
      seen.add(id);
    }
  };
  dupes(
    'project slug',
    projects.map((p) => p.slug),
  );
  dupes(
    'article slug',
    articles.map((a) => a.slug),
  );
  dupes(
    'experience id',
    experience.map((e) => e.id),
  );
  dupes(
    'service id',
    services.map((s) => s.id),
  );

  const slugs = new Set(projects.map((p) => p.slug));
  for (const p of projects) {
    if (!SLUG.test(p.slug)) errors.push(`Invalid project slug "${p.slug}"`);
    if (!p.title.trim() || !p.pitch.trim())
      errors.push(`Project "${p.slug}" needs a title and pitch`);
    for (const l of p.links) {
      if (!l.href.startsWith('https://') || !safeHref(l.href)) {
        errors.push(`Project "${p.slug}" link must be https: ${l.href}`);
      }
    }
  }
  for (const s of services) {
    for (const e of s.evidence)
      if (!slugs.has(e)) errors.push(`Service "${s.id}" cites unknown project "${e}"`);
  }
  for (const a of articles) {
    for (const id of a.projectIds)
      if (!slugs.has(id)) errors.push(`Article "${a.slug}" cites unknown project "${id}"`);
  }
  return errors;
}
