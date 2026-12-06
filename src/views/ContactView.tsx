import { AppLink } from '../components/AppLink';
import {
  contactChannels,
  engagementSteps,
  profile,
  projectBySlug,
  projectHref,
  services,
} from '../content';

export function ContactView() {
  return (
    <div className="prose">
      <p className="lead">{profile.availability}</p>
      <p>
        I'm an independent developer, not an agency. I take on work I can do well myself, and I'll
        tell you early if something is outside what I can deliver.
      </p>

      <h3>What I can help with</h3>
      <ul className="service-list">
        {services.map((s) => (
          <li key={s.id}>
            <strong>{s.title}.</strong> {s.summary}{' '}
            <span className="muted small">
              Evidence:{' '}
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
      <p className="small muted">
        No fixed packages or published rates: scope and cost are agreed per project once I
        understand the problem.
      </p>

      <h3>Get in touch</h3>
      {contactChannels.length > 0 ? (
        <>
          <p>
            A short description of the problem, your timeline and any links help me reply properly.
          </p>
          <ul>
            {contactChannels.map((c) => (
              <li key={c.href}>
                <AppLink href={c.href}>{c.label}</AppLink>
                {c.note && <span className="muted small"> {c.note}</span>}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p>
          A direct contact route is not available yet. In the meantime you can find me on{' '}
          <AppLink href={profile.github}>GitHub</AppLink>.
        </p>
      )}
    </div>
  );
}
