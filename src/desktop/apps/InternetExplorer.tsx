import { useState } from 'react';
import { type Video, videos, youtoobComments } from '../../content';
import { load, save } from '../../lib/storage';

type Page = { kind: 'home' } | { kind: 'video'; id: string };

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

/**
 * Portfolio Videos: an Internet Explorer window around the Youtoob home and video pages.
 * Back, Forward and Refresh only move within these local pages. Nothing is requested from
 * YouTube until the visitor opts in to thumbnails or presses play.
 */
export function InternetExplorer() {
  const [hist, setHist] = useState<{ pages: Page[]; i: number }>({
    pages: [{ kind: 'home' }],
    i: 0,
  });
  const [reloads, setReloads] = useState(0);
  const page = hist.pages[hist.i];
  const go = (p: Page) =>
    setHist(({ pages, i }) => ({ pages: [...pages.slice(0, i + 1), p], i: i + 1 }));
  const step = (d: number) =>
    setHist((h) => ({ ...h, i: Math.min(Math.max(h.i + d, 0), h.pages.length - 1) }));
  const address =
    page.kind === 'home' ? 'http://www.youtoob.com' : `http://www.youtoob.com/watch?v=${page.id}`;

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
        <button type="button" className="ie-btn" onClick={() => step(-1)} disabled={hist.i === 0}>
          <span aria-hidden="true">⇦</span>
          <br />
          Back
        </button>
        <button
          type="button"
          className="ie-btn"
          onClick={() => step(1)}
          disabled={hist.i === hist.pages.length - 1}
        >
          <span aria-hidden="true">⇨</span>
          <br />
          Forward
        </button>
        <button type="button" className="ie-btn" onClick={() => setReloads((n) => n + 1)}>
          <span aria-hidden="true">⟳</span>
          <br />
          Refresh
        </button>
        <button type="button" className="ie-btn" disabled title="Not available">
          <span aria-hidden="true">☆</span>
          <br />
          Favorites
        </button>
      </div>
      <div className="ie-address-bar">
        <label htmlFor="ie-address-input">Address : </label>
        <input id="ie-address-input" type="text" value={address} readOnly />
        <button type="button" className="ie-go-btn" disabled>
          Go
        </button>
      </div>
      <div className="ie-browser-content" key={`${hist.i}-${reloads}`}>
        <Youtoob page={page} go={go} />
      </div>
      <div className="ie-browser-footer-bar">
        <span>Document Ready</span>
      </div>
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
