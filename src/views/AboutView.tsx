import { AppLink } from '../components/AppLink';
import { education, experience, profile } from '../content';

export function AboutView() {
  return (
    <div className="prose">
      <p className="lead">{profile.headline}</p>
      {profile.summary.map((p) => (
        <p key={p}>{p}</p>
      ))}
      <h3>Strengths</h3>
      <ul className="tag-list">
        {profile.strengths.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <h3>Experience</h3>
      {experience.map((e) => (
        <article key={e.id} className="entry">
          <h4>
            {e.organisation} <span className="muted">· {e.role}</span>
            {e.period && <span className="muted"> · {e.period}</span>}
          </h4>
          <ul>
            {e.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </article>
      ))}
      <h3>Education</h3>
      {education.map((e) => (
        <article key={e.id} className="entry">
          <h4>
            {e.qualification} <span className="muted">· {e.institution}</span>
            <span className="muted"> · {e.period}</span>
          </h4>
          <ul>
            {e.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </article>
      ))}
      {profile.quote && (
        <blockquote className="quote">
          <p>“{profile.quote.text}”</p>
          <footer className="muted small">{profile.quote.source}</footer>
        </blockquote>
      )}
      <h3>CV</h3>
      {profile.cvHref ? (
        <p>
          <AppLink href={profile.cvHref}>Download my CV (PDF)</AppLink>
        </p>
      ) : (
        <p className="muted">A public CV is not available yet.</p>
      )}
    </div>
  );
}
