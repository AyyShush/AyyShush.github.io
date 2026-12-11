import { education, experience, profile, projects } from '../../content';

const rule = (s: string) => `${s}\n${'='.repeat(s.length)}`;

/** AayushCV.txt as plain text, built from the verified content model. */
export function cvText(): string {
  const featured = projects.filter((p) => p.confirmed && p.featured);
  return [
    rule(profile.name.toUpperCase()),
    profile.role,
    profile.headline,
    '',
    rule('SUMMARY'),
    ...profile.summary,
    '',
    rule('STRENGTHS'),
    ...profile.strengths.map((s) => `- ${s}`),
    '',
    rule('EXPERIENCE'),
    ...experience.flatMap((e) => [
      `${e.organisation}: ${e.role}${e.period ? ` (${e.period})` : ''}`,
      ...e.points.map((p) => `  - ${p}`),
      '',
    ]),
    rule('EDUCATION'),
    ...education.flatMap((e) => [
      `${e.qualification}, ${e.institution} (${e.period})`,
      ...e.points.map((p) => `  - ${p}`),
      '',
    ]),
    rule('SELECTED PROJECTS'),
    ...featured.map((p) => `- ${p.title}: ${p.pitch}`),
    '',
    rule('LINKS'),
    ...profile.links.map((l) => `${l.label}: ${l.href}`),
    '',
    `Availability: ${profile.availability}`,
  ].join('\n');
}

/** Notepad: a read-only plain-text document. AayushCV.txt and each project's README.txt. */
export function Notepad({
  name,
  text,
  download,
}: {
  name: string;
  text: string;
  download?: string | null;
}) {
  return (
    <div className="notepad">
      <div className="top-toolbar menu-strip" aria-hidden="true">
        <span>File</span>
        <span>Edit</span>
        <span>Format</span>
        <span>View</span>
        <span>Help</span>
      </div>
      {download && (
        <p className="notepad-download">
          <a href={download} target="_blank" rel="noopener noreferrer">
            Download the full CV
          </a>
        </p>
      )}
      <textarea className="notepad-text" readOnly value={text} aria-label={name} />
    </div>
  );
}
