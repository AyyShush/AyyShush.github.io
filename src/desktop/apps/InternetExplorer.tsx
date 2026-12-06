import { useEffect, useState, useSyncExternalStore } from 'react';
import { findRoute } from '../../app/routes';
import { OsMark } from '../../components/OsMark';
import { projectHref, projects, type Video, videos, youtoobComments } from '../../content';
import { load, save } from '../../lib/storage';
import { browser, currentPage, type Page, pageForPath } from '../browser';

/** Stable pseudo-random numbers per video, so "simulated" stats don't change on every render. */
function seeded(key: string) {
  let h = 2166136261;
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h >>> 0) % 10000) / 10000;
  };
}
// Same ranges as the original youtube scripts: 5,000 to 15,000 views, dates 2006 to 2013.
export function simulatedStats(id: string) {
  const r = seeded(id);
  const views = Math.floor(5000 + r() * 10001).toLocaleString('en-GB');
  const start = Date.UTC(2006, 0, 1);
  const d = new Date(start + r() * (Date.UTC(2013, 11, 31) - start));
  const date = d.toLocaleDateString('en-GB', { timeZone: 'UTC' });
  return { views, date };
}

const THUMBS = 'nos.ytThumbs';
const SITE = 'http://ayyshush.dev';
const YT = 'http://www.youtoob.com';

const addressOf = (p: Page) =>
  p.kind === 'home' ? YT : p.kind === 'video' ? `${YT}/watch?v=${p.id}` : `${SITE}${p.path}`;

/** Only this site's own routes and Youtoob's local pages can be typed into the address bar. */
export function parseAddress(raw: string): Page | null {
  const v = raw
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '');
  if (/^youtoob\.com\/?$/i.test(v)) return { kind: 'home' };
  const watch = /^youtoob\.com\/watch\?v=([\w-]{6,20})$/i.exec(v);
  if (watch) return videos.some((x) => x.id === watch[1]) ? { kind: 'video', id: watch[1] } : null;
  const site = /^(?:ayyshush\.dev)?(\/[\w/-]*)$/i.exec(v);
  if (!site) return null;
  const path = site[1].endsWith('/') ? site[1] : `${site[1]}/`;
  return pageForPath(path);
}

const LINKS: { label: string; page: Page }[] = [
  { label: 'Youtoob', page: { kind: 'home' } },
  { label: 'DevBlog', page: { kind: 'route', path: '/blog/' } },
  { label: 'Work with me', page: { kind: 'route', path: '/contact/' } },
];

/**
 * Internet Explorer: Youtoob's home and watch pages, plus this site's case studies, articles and
 * contact page rendered as web pages. Back, Forward, Refresh and Home move through the shared
 * local history (browser.ts). The address bar accepts only allowlisted local addresses; nothing
 * external is fetched or framed except a YouTube video the visitor chooses to play.
 */
export function InternetExplorer() {
  const state = useSyncExternalStore(browser.subscribe, browser.get, browser.get);
  const page = currentPage(state);
  const [typed, setTyped] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const go = (p: Page) => {
    setError(null);
    browser.go(p);
  };

  // Keep the desktop's deep link in step with the page on show (no extra history entries).
  useEffect(() => {
    setTyped(null);
    if (page.kind === 'route' && decodeURIComponent(window.location.hash.slice(1)) !== page.path)
      history.replaceState(history.state, '', `#${page.path}`);
  }, [page]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = parseAddress(typed ?? addressOf(page));
    if (p) go(p);
    else setError(typed ?? '');
  };

  return (
    <div className="ie">
      <div className="ie-top-toolbar menu-strip" aria-hidden="true">
        <span>File</span>
        <span>Edit</span>
        <span>View</span>
        <span>Favorites</span>
        <span>Tools</span>
        <span>Help</span>
      </div>
      <div className="ie-toolbar">
        <button
          type="button"
          className="ie-btn"
          onClick={() => {
            setError(null);
            browser.step(-1);
          }}
          disabled={state.i === 0}
        >
          <span aria-hidden="true">⇦</span>
          <br />
          Back
        </button>
        <button
          type="button"
          className="ie-btn"
          onClick={() => {
            setError(null);
            browser.step(1);
          }}
          disabled={state.i === state.pages.length - 1}
        >
          <span aria-hidden="true">⇨</span>
          <br />
          Forward
        </button>
        <button
          type="button"
          className="ie-btn"
          onClick={() => {
            setError(null);
            browser.reload();
          }}
        >
          <span aria-hidden="true">⟳</span>
          <br />
          Refresh
        </button>
        <button type="button" className="ie-btn" onClick={() => go({ kind: 'home' })}>
          <span aria-hidden="true">⌂</span>
          <br />
          Home
        </button>
        <button type="button" className="ie-btn" disabled title="Not available">
          <span aria-hidden="true">☆</span>
          <br />
          Favorites
        </button>
      </div>
      <form className="ie-address-bar" onSubmit={submit}>
        <label htmlFor="ie-address-input">Address : </label>
        <input
          id="ie-address-input"
          type="text"
          value={typed ?? addressOf(page)}
          onChange={(e) => setTyped(e.target.value)}
          spellCheck={false}
          autoComplete="off"
        />
        <button type="submit" className="ie-go-btn">
          Go
        </button>
      </form>
      <nav className="ie-links" aria-label="Links">
        <span aria-hidden="true">Links</span>
        {LINKS.map((l) => (
          <button key={l.label} type="button" className="linklike" onClick={() => go(l.page)}>
            {l.label}
          </button>
        ))}
      </nav>
      <div className="ie-browser-content" key={`${state.i}-${state.reloads}`}>
        {error !== null ? (
          <CannotDisplay address={error} />
        ) : page.kind === 'route' ? (
          <SitePage path={page.path} />
        ) : (
          <Youtoob page={page} go={go} />
        )}
      </div>
      <div className="ie-browser-footer-bar">
        <span>{error !== null ? 'Error on page' : 'Done'}</span>
        <span>{page.kind === 'route' ? 'Internet' : 'Local intranet'}</span>
      </div>
    </div>
  );
}

/** A page of this site, rendered from the shared content as a web page inside the browser. */
function SitePage({ path }: { path: string }) {
  const route = findRoute(path);
  return (
    <div className="ie-site">
      <header className="ie-site-header">
        <OsMark size={20} /> <span>ayyshush.dev</span>
      </header>
      <main className="ie-site-main">
        <h1>{route.title}</h1>
        {route.render()}
      </main>
    </div>
  );
}

function CannotDisplay({ address }: { address: string }) {
  return (
    <div className="ie-error">
      <h1>The page cannot be displayed</h1>
      <p>
        <code>{address || '(empty)'}</code> is not available in this browser. It only opens this
        site's own pages and Youtoob.
      </p>
      <ul>
        <li>Check the address for typing errors.</li>
        <li>Use the Links bar or the Home button.</li>
      </ul>
    </div>
  );
}

function Youtoob({ page, go }: { page: Page; go: (p: Page) => void }) {
  const [thumbs, setThumbs] = useState(() => load(THUMBS, ['1'], '' as '1', true) === '1');
  const allowThumbs = () => {
    setThumbs(true);
    save(THUMBS, '1', true);
  };
  const video = page.kind === 'video' ? videos.find((v) => v.id === page.id) : undefined;

  return (
    <div className="youtoob">
      <header className="yt-header">
        <div className="logo">
          <span className="you-text">YOU</span>
          <span className="toob-text">
            TOOB
            <sup className="tm-text">TM</sup>
          </span>
          <span className="broadcast-text">Broadcast Yourself</span>
        </div>
        <nav className="navigation" aria-label="Youtoob">
          <button type="button" className="linklike" onClick={() => go({ kind: 'home' })}>
            Home
          </button>
          <span>Videos</span>
          <span>Channels</span>
          <span>Categories</span>
          <span>Upload</span>
        </nav>
      </header>
      <p className="yt-note">
        Views, dates and comments are simulated for the retro look.
        {!thumbs && (
          <>
            {' '}
            Thumbnails come from YouTube.{' '}
            <button type="button" className="linklike" onClick={allowThumbs}>
              Load thumbnails
            </button>
          </>
        )}
      </p>
      {video ? (
        <VideoPage video={video} go={go} thumbs={thumbs} />
      ) : (
        <main className="videos-grid">
          {videos.map((v) => {
            const s = simulatedStats(v.id);
            return (
              <div className="video-thumbnail" key={v.id}>
                <button type="button" onClick={() => go({ kind: 'video', id: v.id })}>
                  <Thumb v={v} show={thumbs} />
                  <p>{v.title}</p>
                </button>
                <p className="views">
                  {s.views} views | Added: {s.date}
                </p>
              </div>
            );
          })}
        </main>
      )}
      <footer className="yt-footer">
        <p>Powered by Youtoob © 2024 | Privacy Policy</p>
      </footer>
    </div>
  );
}

function Thumb({ v, show }: { v: Video; show: boolean }) {
  return show ? (
    <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" />
  ) : (
    <span className="thumb-placeholder" aria-hidden="true">
      ▶
    </span>
  );
}

function VideoPage({
  video,
  go,
  thumbs,
}: {
  video: Video;
  go: (p: Page) => void;
  thumbs: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const s = simulatedStats(video.id);
  const r = seeded(`${video.id}:c`);
  const comments = [...youtoobComments].sort(() => r() - 0.5).slice(0, 5);
  const project = projects.find((p) => p.video === video.id);
  return (
    <main className="video-page">
      <section className="video-player">
        <div className="player-frame">
          {playing ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1`}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <button type="button" className="player-start" onClick={() => setPlaying(true)}>
              <span aria-hidden="true">▶</span> Play video
              <small>Loads the privacy-enhanced YouTube player</small>
            </button>
          )}
        </div>
        <h2>{video.title}</h2>
        <p className="video-info">
          Uploaded by Frostymart | Views: {s.views} | Added on: {s.date}
        </p>
        {project && (
          <p>
            <button
              type="button"
              className="linklike"
              onClick={() => go({ kind: 'route', path: projectHref(project.slug) })}
            >
              Read the {project.title} case study
            </button>
          </p>
        )}
        <div className="comments">
          <h3>Comments (simulated):</h3>
          {comments.map((c) => (
            <div className="comment" key={c.user}>
              <p>
                <strong>{c.user}</strong>: {c.text}
              </p>
            </div>
          ))}
        </div>
      </section>
      <aside className="recommended-list">
        <h3>Recommended Videos</h3>
        {videos
          .filter((v) => v.id !== video.id)
          .map((v) => {
            const rs = simulatedStats(v.id);
            return (
              <button
                type="button"
                className="recommended-video-item"
                key={v.id}
                onClick={() => go({ kind: 'video', id: v.id })}
              >
                <span className="recommended-thumbnail">
                  <Thumb v={v} show={thumbs} />
                  <span className="video-duration">1:51</span>
                </span>
                <span className="recommended-info">
                  <span className="recommended-title">{v.title}</span>
                  <span className="recommended-metadata">
                    Posted on {rs.date}
                    <br />
                    {rs.views} views
                  </span>
                </span>
              </button>
            );
          })}
      </aside>
    </main>
  );
}
