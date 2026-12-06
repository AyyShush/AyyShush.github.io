import { Panel } from '../components/Panel';
import { experience, profile, projects, services } from '../content';
import { BlogListView } from '../views/BlogViews';
import { ProjectCard } from '../views/ProjectViews';

export function HomePage() {
  return (
    <>
      <section className="hero panel" aria-labelledby="hero-name">
        <div className="title-bar" aria-hidden="true">
          AayushShukla.txt
        </div>
        <div className="panel-body">
          <h1 id="hero-name">{profile.name}</h1>
          <p className="role">{profile.role}</p>
          <p className="lead">{profile.headline}</p>
          {profile.summary.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <div className="actions">
            <a className="button button-primary" href="/projects/">
              See my projects
            </a>
            {profile.cvHref ? (
              <a className="button" href={profile.cvHref}>
                Download CV
              </a>
            ) : null}
            <a className="button" href="/contact/">
              Work with me
            </a>
            <a className="button" href="https://github.com/AyyShush" rel="noopener noreferrer">
              GitHub
            </a>
          </div>
          <p className="muted small">{profile.availability}</p>
        </div>
      </section>

      <Panel title="Experience and strengths" id="experience">
        <ul className="tag-list">
          {profile.strengths.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        {experience.slice(0, 1).map((e) => (
          <div key={e.id}>
            <h3>
              {e.organisation} <span className="muted">· {e.role}</span>
            </h3>
            <ul>
              {e.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        ))}
        <p>
          <a href="/about/">More about me →</a>
        </p>
      </Panel>

      <Panel title="Selected projects" id="projects">
        <div className="card-grid">
          {projects
            .filter((p) => p.featured)
            .map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
        </div>
        <p>
          <a href="/projects/">All {projects.length} projects →</a>
        </p>
      </Panel>

      <div className="two-col">
        <Panel title="Latest from the DevBlog" id="blog">
          <BlogListView limit={3} />
        </Panel>
        <Panel title="Work with me" id="consulting">
          <ul>
            {services.slice(0, 4).map((s) => (
              <li key={s.id}>{s.title}</li>
            ))}
          </ul>
          <p>
            <a href="/contact/">Services and contact →</a>
          </p>
        </Panel>
      </div>
    </>
  );
}
