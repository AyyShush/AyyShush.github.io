import { AppLink } from '../components/AppLink';
import { engagementSteps, profile, projectBySlug, projectHref, services } from '../content';

export function ContactView() {
  return (
    <div className="prose">
      <p className="lead">{profile.availability}</p>
      <h3>What I can help with</h3>
      <ul className="service-list">
        {services.map((s) => (
          <li key={s.id}>
            <strong>{s.title}.</strong> {s.summary}{' '}
            <span className="muted small">
              See:{' '}
              {s.evidence.map((slug, i) => (
                <span key={slug}>
                  {i > 0 && ', '}
                  <AppLink href={projectHref(slug)}>{projectBySlug(slug)?.title ?? slug}</AppLink>
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <h3>How it works</h3>
      <ol className="steps">
        {engagementSteps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <h3>Get in touch</h3>
      {profile.contactHref ? (
        <p>
          <AppLink href={profile.contactHref}>Contact me</AppLink>
        </p>
      ) : (
        <p>
          A direct contact route is not available yet. In the meantime you can find me on{' '}
          <AppLink href={profile.github}>GitHub</AppLink>.
        </p>
      )}
    </div>
  );
}
