import { AppLink } from '../components/AppLink';
import { ProjectBadges } from '../components/Badges';
import { FlowDiagram } from '../components/FlowDiagram';
import {
  articleHref,
  articles,
  categoryLabels,
  type Project,
  type ProjectCategory,
  projectHref,
  projects,
  videos,
} from '../content';

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card">
      <h3>
        {project.icon && <img src={project.icon} alt="" width={32} height={32} />}
        <AppLink href={projectHref(project.slug)}>{project.title}</AppLink>
      </h3>
      <ProjectBadges project={project} />
      <p>{project.pitch}</p>
      <p className="muted small">{project.stack.join(' · ')}</p>
    </article>
  );
}

export function FeaturedProjects() {
  return (
    <div className="card-grid">
      {projects
        .filter((p) => p.featured)
        .map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
    </div>
  );
}

export function ProjectListView() {
  const byCategory = Object.keys(categoryLabels) as ProjectCategory[];
  return (
    <div className="prose">
      <h3>Featured</h3>
      <FeaturedProjects />
      <h3>Catalogue</h3>
      {byCategory.map((cat) => {
        const list = projects.filter((p) => p.category === cat);
        if (!list.length) return null;
        return (
          <section key={cat} className="catalogue">
            <h4>{categoryLabels[cat]}</h4>
            <ul className="file-list">
              {list.map((p) => (
                <li key={p.slug}>
                  <AppLink href={projectHref(p.slug)}>{p.title}</AppLink>
                  <span className="muted"> {p.pitch}</span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export function ProjectView({ project }: { project: Project }) {
  // Articles linked from a section are not listed again under Related writing.
  const inline = new Set(project.sections.map((s) => s.article));
  const related = articles.filter(
    (a) => a.projectIds.includes(project.slug) && !inline.has(a.slug),
  );
  const video = videos.find((v) => v.id === project.video);
  return (
    <article className="prose">
      <p className="lead">{project.pitch}</p>
      <ProjectBadges project={project} />
      <dl className="facts">
        <dt>Role</dt>
        <dd>{project.role}</dd>
        <dt>Stack</dt>
        <dd>{project.stack.join(', ')}</dd>
        <dt>Category</dt>
        <dd>{categoryLabels[project.category]}</dd>
        {project.period && (
          <>
            <dt>When</dt>
            <dd>{project.period}</dd>
          </>
        )}
        {project.context && (
          <>
            <dt>Context</dt>
            <dd>{project.context}</dd>
          </>
        )}
      </dl>
      {project.highlights && (
        <section>
          <h3>Highlights</h3>
          <ul>
            {project.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </section>
      )}
      {project.architecture && (
        <section>
          <h3>Architecture</h3>
          <FlowDiagram
            label={`${project.title} architecture`}
            steps={project.architecture.map((name) => ({ name }))}
          />
        </section>
      )}
      {project.sections.map((s) => {
        const a = s.article ? articles.find((x) => x.slug === s.article) : undefined;
        return (
          <section key={s.heading}>
            <h3>{s.heading}</h3>
            {s.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {a && (
              <p className="small">
                In depth: <AppLink href={articleHref(a.slug)}>{a.title}</AppLink>
              </p>
            )}
          </section>
        );
      })}
      {!project.sections.length && <p className="muted">A full write-up is coming.</p>}
      {video && (
        <>
          <h3>Video</h3>
          <p>
            <AppLink href={`https://www.youtube.com/watch?v=${video.id}`}>
              Watch “{video.title}” on YouTube
            </AppLink>{' '}
            <span className="muted small">
              (or in <AppLink href={`/desktop/#video:${video.id}`}>Youtoob</AppLink>)
            </span>
          </p>
        </>
      )}
      {project.links.length > 0 && (
        <>
          <h3>Links</h3>
          <ul>
            {project.links.map((l) => (
              <li key={l.href}>
                <AppLink href={l.href}>{l.label}</AppLink>
              </li>
            ))}
          </ul>
        </>
      )}
      {related.length > 0 && (
        <>
          <h3>Related writing</h3>
          <ul>
            {related.map((a) => (
              <li key={a.slug}>
                <AppLink href={articleHref(a.slug)}>{a.title}</AppLink>
              </li>
            ))}
          </ul>
        </>
      )}
      <p>
        <AppLink href="/projects/">← All projects</AppLink>
      </p>
    </article>
  );
}
