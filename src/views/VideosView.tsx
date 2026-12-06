import { AppLink } from '../components/AppLink';
import { projectHref, projects, videos } from '../content';

/** The Youtoob videos as a plain list: each links to YouTube, Youtoob and its case study. */
export function VideosView() {
  return (
    <div className="prose">
      <p>
        Gameplay, prototypes and experiments from my YouTube channel, in the order of the original
        Youtoob app. Nothing from YouTube loads on this page.
      </p>
      <ul className="video-index">
        {videos.map((v) => {
          const project = projects.find((p) => p.video === v.id);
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
      <p>
        <AppLink href="https://www.youtube.com/@frostymart">The full channel on YouTube</AppLink>
      </p>
    </div>
  );
}
