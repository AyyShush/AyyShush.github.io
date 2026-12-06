import { AppLink } from '../components/AppLink';
import { ProjectBadges } from '../components/Badges';
import { FlowDiagram } from '../components/FlowDiagram';
import { OsMark } from '../components/OsMark';
import { TelemetryPanel } from '../components/Telemetry';
import {
  articleHref,
  articles,
  categoryLabels,
  contactChannels,
  education,
  engagementSteps,
  experience,
  type Project,
  profile,
  projectBySlug,
  projectHref,
  projects,
  services,
  videos,
} from '../content';
import { LAYERS } from '../views/InfraView';

const SECTIONS = [
  ['intro', 'Intro'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['ecosystem', 'Ecosystem'],
  ['journey', 'Journey'],
  ['archive', 'Archive'],
  ['evidence', 'Evidence'],
  ['media', 'DevBlog and videos'],
  ['work', 'Work with me'],
] as const;

/** A full-width chapter of the home page, headed by a bitmap label in the original style. */
function Chapter({
  id,
  label,
  title,
  children,
}: {
  id: string;
  label: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="chapter reveal" id={id} aria-labelledby={`${id}-title`}>
      <p className="chapter-label" aria-hidden="true">
        {label}
      </p>
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}

/** Technology -> the projects that actually used it, from each project's stack. */
function evidenceMap(): [string, Project[]][] {
  const map = new Map<string, Project[]>();
  for (const p of projects) for (const t of p.stack) map.set(t, [...(map.get(t) ?? []), p]);
  return [...map.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
}

const featured = projects.filter((p) => p.featured);
const edu = Object.fromEntries(education.map((e) => [e.id, e]));
const [lead, ...rest] = featured;

export function HomePage() {
  return (
    <div className="home">
      <nav className="chapter-nav" aria-label="On this page">
        <ul>
          {SECTIONS.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <section className="intro" id="intro" aria-labelledby="hero-name">
        <p className="chapter-label" aria-hidden="true">
          C:\Users\Frosty\AayushShukla.txt
        </p>
        <h1 id="hero-name">{profile.name}</h1>
        <p className="role">{profile.role}</p>
        <p className="lead">{profile.headline}</p>
        {profile.summary.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <ul className="chips" aria-label="Strengths">
          {profile.strengths.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        {profile.quote && (
          <blockquote className="quote">
            <p>“{profile.quote.text}”</p>
            <footer className="muted small">{profile.quote.source}</footer>
          </blockquote>
        )}
        <div className="actions">
          <a className="button button-primary" href="#projects">
            See my work
          </a>
          {profile.cvHref && (
            <a className="button" href={profile.cvHref}>
              Download CV
            </a>
          )}
          <a className="button" href="#work">
            Work with me
          </a>
          {profile.links.map((l) => (
            <AppLink key={l.href} className="button" href={l.href}>
              {l.label}
            </AppLink>
          ))}
        </div>
        <p className="muted small">{profile.availability}</p>
      </section>

      <Chapter id="experience" label="Experience.log" title="Professional experience">
        <ol className="timeline">
          {experience.map((e) => (
            <li key={e.id}>
              <h3>
                {e.organisation} <span className="muted">· {e.role}</span>
                {e.period && <span className="muted"> · {e.period}</span>}
              </h3>
              <ul>
                {e.points.slice(0, 3).map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <p>
          <a href="/about/">Full experience, education and CV →</a>
        </p>
      </Chapter>

      <Chapter id="projects" label="My Documents\Projects" title="Featured engineering">
        {lead && (
          <article className="spotlight">
            <div>
              <h3>
                <a href={projectHref(lead.slug)}>{lead.title}</a>
              </h3>
              <ProjectBadges project={lead} />
              <p className="lead">{lead.pitch}</p>
              {lead.highlights && (
                <ul>
                  {lead.highlights.slice(0, 3).map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              )}
              <p>
                <a href={projectHref(lead.slug)}>Read the case study →</a>
              </p>
            </div>
            {lead.architecture && (
              <FlowDiagram
                label={`${lead.title} architecture`}
                steps={lead.architecture.map((name) => ({ name }))}
              />
            )}
          </article>
        )}
        <ul className="feature-rows">
          {rest.map((p) => (
            <li key={p.slug}>
              <img src={p.icon ?? '/icons/file.svg'} alt="" width={48} height={48} />
              <div>
                <h3>
                  <a href={projectHref(p.slug)}>{p.title}</a>
                </h3>
                <ProjectBadges project={p} />
                <p>{p.pitch}</p>
                <p className="muted small">{p.stack.join(' · ')}</p>
              </div>
            </li>
          ))}
        </ul>
      </Chapter>

      <Chapter id="ecosystem" label="My Computer" title="The living ecosystem">
        <div className="two-col">
          <div>
            <p>
              My projects run on a small homelab I build and maintain. Monitoring flows from the
              servers to a typed API; this site will only ever read a small published summary.
            </p>
            <FlowDiagram
              label="Monitoring data flow, from servers to this website"
              steps={LAYERS}
            />
          </div>
          <div>
            <h3>Live telemetry</h3>
            {/* Hydrated by the home page script (entry-home.tsx), like the BIOS above. */}
            <div id="telemetry">
              <TelemetryPanel />
            </div>
            <p>
              <a href="/infrastructure/">What is published, and why →</a> ·{' '}
              <a href="/desktop/#taskmgr">Task Manager</a>
            </p>
          </div>
        </div>
      </Chapter>

      <Chapter id="journey" label="History.txt" title="The journey so far">
        <ol className="journey">
          <li>
            <h3>Learning to code</h3>
            <p>
              QBASIC at 12, then websites at school. A {edu.bca?.qualification} at{' '}
              {edu.bca?.institution} ({edu.bca?.period}), including a{' '}
              <a href={projectHref('student-portal')}>PHP and MySQL web portal</a>.
            </p>
          </li>
          <li>
            <h3>Games and the old internet</h3>
            <p>
              Small Unity games and experiments, published on{' '}
              <AppLink href="https://ayyshush.itch.io/">Itch.io</AppLink> and{' '}
              <AppLink href="https://www.youtube.com/@frostymart">YouTube</AppLink>. Every one is in
              the <a href="#archive">archive</a>, and the videos are on the{' '}
              <a href="/videos/">Videos</a> page.
            </p>
          </li>
          <li>
            <h3>The first portfolio</h3>
            <p>
              A sideways-scrolling, Mario-inspired portfolio, still playable as{' '}
              <a href="/oldportfolio/">OldPortfolio.exe</a>.
            </p>
          </li>
          <li>
            <h3>An MA in games and playable experiences</h3>
            <p>
              {edu.ma?.qualification}, {edu.ma?.institution}, with VR, AR and simulation projects
              such as <a href={projectHref('foul-sea')}>Foul-Sea</a>, my degree show piece.
            </p>
          </li>
          <li>
            <h3>Professional work</h3>
            <p>
              VR engineering at Gemba from 2022, then freelance from 2025: see{' '}
              <a href="#experience">Experience</a>.
            </p>
          </li>
          <li>
            <h3>Systems I run myself</h3>
            <p>
              {projects
                .filter((p) => p.category === 'systems' || p.category === 'bots')
                .map((p, i) => (
                  <span key={p.slug}>
                    {i > 0 && ', '}
                    <a href={projectHref(p.slug)}>{p.title}</a>
                  </span>
                ))}
              , and <a href={projectHref('nostalgia-os')}>this site</a>.
            </p>
          </li>
        </ol>
      </Chapter>

      <Chapter id="archive" label="C:\Archive" title="Every project">
        <div className="table-scroll">
          <table className="archive">
            <caption className="visually-hidden">
              All projects with category, status and stack
            </caption>
            <thead>
              <tr>
                <th scope="col">Project</th>
                <th scope="col">Category</th>
                <th scope="col">Status</th>
                <th scope="col">Stack</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.slug}>
                  <th scope="row">
                    <a href={projectHref(p.slug)}>{p.title}</a>
                  </th>
                  <td>{categoryLabels[p.category]}</td>
                  <td>{p.status.replace('-', ' ')}</td>
                  <td>{p.stack.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Chapter>

      <Chapter id="evidence" label="Device Manager" title="Technology, with evidence">
        <p>No skill percentages: each technology links to where I actually used it.</p>
        <dl className="evidence">
          {evidenceMap().map(([tech, ps]) => (
            <div key={tech}>
              <dt>{tech}</dt>
              <dd>
                {ps.map((p, i) => (
                  <span key={p.slug}>
                    {i > 0 && ', '}
                    <a href={projectHref(p.slug)}>{p.title}</a>
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Chapter>

      <Chapter id="media" label="Youtoob" title="DevBlog, videos and creative work">
        <div className="two-col">
          <div>
            <h3>DevBlog</h3>
            {articles.length ? (
              <ul className="article-list">
                {articles.slice(0, 3).map((a) => (
                  <li key={a.slug}>
                    <a href={articleHref(a.slug)}>{a.title}</a>
                    <p className="small">{a.description}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">The first articles are being reviewed. Check back soon.</p>
            )}
            <p>
              <a href="/blog/">All writing →</a>
            </p>
          </div>
          <div>
            <h3>Videos</h3>
            <ul className="video-list">
              {videos.slice(0, 5).map((v) => (
                <li key={v.id}>
                  <AppLink href={`https://www.youtube.com/watch?v=${v.id}`}>{v.title}</AppLink>
                </li>
              ))}
            </ul>
            <p className="small">
              <a href="/videos/">All videos and their case studies →</a> Or watch them on{' '}
              <a href="/desktop/#youtoob">Youtoob</a>, in the Desktop edition.
            </p>
          </div>
        </div>
      </Chapter>

      <Chapter id="work" label="Contact Me!" title="Work with me">
        <ul className="services">
          {services.map((s) => (
            <li key={s.id}>
              <h3>{s.title}</h3>
              <p>{s.summary}</p>
              <p className="small muted">
                Evidence:{' '}
                {s.evidence.map((slug, i) => (
                  <span key={slug}>
                    {i > 0 && ', '}
                    <a href={projectHref(slug)}>{projectBySlug(slug)?.title ?? slug}</a>
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ul>
        <h3>How it works</h3>
        <ol className="steps">
          {engagementSteps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p>
          {contactChannels.length ? (
            <a className="button button-primary" href="/contact/">
              Get in touch
            </a>
          ) : (
            <span className="muted">A public contact route is not available yet.</span>
          )}
        </p>
        <p className="signoff">
          <OsMark /> Thanks for visiting. Best viewed at 800x600 with the sound on.{' '}
          <a href="#bios">Boot again ↑</a>
        </p>
      </Chapter>
    </div>
  );
}
