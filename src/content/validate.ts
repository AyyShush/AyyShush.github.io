import { safeHref } from '../lib/url';
import { articles } from './blog';
import { contactChannels, cvHref } from './contact';
import { experience, services } from './profile';
import { projects } from './projects';
import { SLUG } from './urls';
import { videos } from './videos';

/** Returns a list of problems with the public content. The build fails if any are found. */
export function validateContent(): string[] {
  const errors: string[] = [];
  const ids = {
    'project slug': projects.map((p) => p.slug),
    'article slug': articles.map((a) => a.slug),
    'experience id': experience.map((e) => e.id),
    'service id': services.map((s) => s.id),
  };
  for (const [kind, list] of Object.entries(ids)) {
    const dupes = list.filter((id, i) => list.indexOf(id) !== i);
    for (const id of dupes) errors.push(`Duplicate ${kind} "${id}"`);
  }

  const slugs = new Set(ids['project slug']);
  for (const p of projects) {
    if (!SLUG.test(p.slug)) errors.push(`Invalid project slug "${p.slug}"`);
    if (!p.title.trim() || !p.pitch.trim())
      errors.push(`Project "${p.slug}" needs a title and pitch`);
    for (const s of p.sections)
      if (s.article && !articles.some((a) => a.slug === s.article))
        errors.push(`Project "${p.slug}" cites unknown article "${s.article}"`);
    if (p.video && !videos.some((v) => v.id === p.video))
      errors.push(`Project "${p.slug}" cites unknown video "${p.video}"`);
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
  for (const c of contactChannels) {
    const ok = c.href.startsWith('mailto:')
      ? /^mailto:[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(c.href)
      : c.href.startsWith('https://');
    if (!ok || !safeHref(c.href))
      errors.push(`Contact "${c.label}" is not a valid https or email link: ${c.href}`);
  }
  if (cvHref && !safeHref(cvHref)) errors.push(`CV link is not a safe URL: ${cvHref}`);
  return errors;
}
