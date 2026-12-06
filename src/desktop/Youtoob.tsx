import { useState } from 'react';
import { type Video, videos } from '../content';

/** Curated portfolio videos. Nothing loads from YouTube until a thumbnail is clicked. */
export function Youtoob() {
  const [playing, setPlaying] = useState<Video | null>(null);
  return (
    <div className="youtoob">
      <div className="address-bar" aria-hidden="true">
        Address: <span>http://www.youtoob.com{playing ? `/watch?v=${playing.id}` : ''}</span>
      </div>
      <div className="youtoob-page">
        <p className="youtoob-logo">
          <span>You</span>toob <small>Broadcast Yourself</small>
        </p>
        {playing ? (
          <>
            <button type="button" className="button" onClick={() => setPlaying(null)}>
              ← Back to videos
            </button>
            <h3>{playing.title}</h3>
            <div className="video-frame">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${playing.id}?autoplay=1`}
                title={playing.title}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </div>
          </>
        ) : (
          <>
            <p className="muted small">Videos load from YouTube only when you choose one.</p>
            <ul className="video-grid">
              {videos.map((v) => (
                <li key={v.id}>
                  <button type="button" onClick={() => setPlaying(v)}>
                    <img
                      src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`}
                      alt=""
                      loading="lazy"
                      width={160}
                      height={90}
                    />
                    <span>{v.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
