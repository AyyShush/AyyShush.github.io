import { AppLink } from '../components/AppLink';
import { projectHref, projects, videos } from '../content';

const projectFor = (id: string) => projects.find((p) => p.video === id);
const demos = videos.filter((v) => projectFor(v.id));
const others = videos.filter((v) => !projectFor(v.id));

function VideoList({ list }: { list: typeof videos }) {
  return (
    <ul className="video-index">
      {list.map((v) => {
        const project = projectFor(v.id);
        return (
          <li key={v.id}>
            <AppLink href={`https://www.youtube.com/watch?v=${v.id}`}>{v.title}</AppLink>
            <span className="small">
              {' '}
              · <AppLink href={`/desktop/#video:${v.id}`}>Watch in Youtoob</AppLink>
              {project && (
                <>
                  {' '}
                  · <AppLink href={projectHref(project.slug)}>{project.title} case study</AppLink>
                </>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** The Youtoob videos, split into demonstrations (with case studies) and other videos. */
export function VideosView() {
  return (
    <div className="prose">
      <p>
        Gameplay, prototypes and experiments from my YouTube channel, in the order of the original
        Youtoob app. Nothing from YouTube loads on this page.
      </p>
      <h3>Demonstrations</h3>
      <p className="small muted">Gameplay and prototypes, each with its case study.</p>
      <VideoList list={demos} />
      <h3>Other videos</h3>
      <VideoList list={others} />
      <h3>Vlogs</h3>
      <p className="muted">None published yet.</p>
      <p>
        <AppLink href="https://www.youtube.com/@frostymart">The full channel on YouTube</AppLink>
      </p>
    </div>
  );
}
