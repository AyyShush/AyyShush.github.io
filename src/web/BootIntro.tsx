import { BOOT_TRANSCRIPT } from '../desktop/bootScript';

/** A static first screen: no overlay, autoplay, or scripted navigation. */
export function BootIntro() {
  return (
    <section className="entry-bios" aria-labelledby="entry-title">
      <div className="entry-bios-screen">
        <header className="entry-bios-header">
          <span>BIOS v1.0.0</span>
          <span>Retro Computing Corporation</span>
        </header>
        <div className="entry-bios-content">
          <p className="entry-post">Personal computer / interactive portfolio</p>
          <h1 id="entry-title">* * * Nostalgia OS * * *</h1>
          <p className="entry-post">System ready. Awaiting input.</p>
          <pre className="entry-transcript" aria-label="Boot sequence preview">
            {BOOT_TRANSCRIPT}
          </pre>
          <div className="entry-actions">
            <a className="entry-boot" href="/desktop/?boot=1">
              Boot Nostalgia OS <span aria-hidden="true">▶</span>
            </a>
            <a className="entry-scroll" href="#main">
              Explore portfolio <span aria-hidden="true">↓</span>
            </a>
          </div>
          <p className="entry-hint">Or scroll down to continue. No boot required.</p>
        </div>
        <footer className="entry-bios-footer">Nostalgia OS / Aayush Shukla</footer>
      </div>
    </section>
  );
}
