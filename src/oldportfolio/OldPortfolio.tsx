import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { contactChannels, profile } from '../content';
import { legacySkills, slides, thingsIDo } from '../content/legacy';

const SECTIONS = 7;
const tile = (cls: string, style?: CSSProperties, id?: string) => (
  <div className={cls} style={style} id={id} />
);
const clouds = (img: string, speed: 'fast' | 'slow' = 'fast', y = '100%') => (
  <div
    className={`cloud-strip high ${speed}`}
    style={{ transform: `translateY(${y})` }}
    aria-hidden="true"
  >
    <img src={`/legacy/img/${img}.png`} alt="" />
  </div>
);

/**
 * OldPortfolio.exe: the original side-scrolling adventure (indexold.html with
 * scripts/functionalities.js). Scrolling down moves the world sideways; the character runs in
 * the scroll direction and hops onto pipes.
 */
export function OldPortfolio() {
  const mario = useRef<HTMLDivElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const welcome = useRef<HTMLDialogElement>(null);
  const castle = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    welcome.current?.showModal();
    const m = mario.current;
    const c = container.current;
    if (!m || !c) return;
    let old = window.scrollY;
    let timer = 0;
    let onPipe = false;
    const progress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? window.scrollY / max : 0;
    };
    const onScroll = () => {
      m.className = window.scrollY < old ? 'marioRunL' : 'marioRunR';
      clearTimeout(timer);
      const p = progress() * 100;
      m.style.left = `${Math.min(p, 78)}%`;
      c.style.left = `${-p * 6}%`;
      timer = window.setTimeout(() => {
        m.className = 'mariofaceR';
      }, 350);
      old = window.scrollY;
    };
    // Hop onto a pipe when the character overlaps one (the original 100 ms collision check).
    const hit = (a: DOMRect, b: DOMRect) =>
      !(a.bottom < b.top || a.top > b.bottom || a.right < b.left || a.left > b.right);
    const check = () => {
      const mr = m.getBoundingClientRect();
      const colliding = [...document.querySelectorAll('.pipeVert')].some((p) =>
        hit(mr, p.getBoundingClientRect()),
      );
      if (colliding) {
        if (!onPipe) m.className = 'marioJump';
        m.style.top = 'calc(80% - 153px)';
        onPipe = true;
      } else {
        m.style.top = '80%';
        onPipe = false;
      }
    };
    const interval = window.setInterval(check, 100);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, []);

  const scrollToSection = (n: number) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo(0, (n / (SECTIONS - 1)) * max);
  };

  return (
    <>
      <dialog className="nes-dialog is-rounded" id="startAlert" ref={welcome}>
        <form method="dialog">
          <h3 className="title">Welcome to my Webpage</h3>
          <p>
            The page contains basic information and features described by an image carousel along
            with some hyperlinks which redirect to the corresponding YouTube videos of work during
            practicing game des or while making some projects.
          </p>
          <p>
            The Website was designed in order to work on a device that features a widescreen such as
            a laptop or a computer using on Chrome or any other similar browser. Additionally, some
            parts of the website are yet to be made responsive thus some elements may be glitchy on
            devices with a screen resolution less than 1920 x 1080p therefore, zoom-out a little if
            you're on a device with lower resolution.
          </p>
          <p className="archive-note">
            This is an archived version of my old portfolio. The current one is the{' '}
            <a href="/">Web edition</a>.
          </p>
          <menu className="dialog-menu">
            <button className="nes-btn is-success" type="submit">
              Close
            </button>
          </menu>
        </form>
      </dialog>
      <div ref={mario} id="mario" className="mariofaceR" style={{ zIndex: 10, top: '80%' }} />
      <header>
        <button type="button" className="logo" onClick={() => scrollToSection(0)}>
          AyyShush!
        </button>
        <ul>
          {(
            [
              ['Home', 0],
              ['About', 2],
              ['Skills', 3],
              ['Work', 4],
              ['Contact', 6],
            ] as const
          ).map(([label, n]) => (
            <li key={label}>
              <button type="button" className="nes-btn" onClick={() => scrollToSection(n)}>
                {label}
              </button>
            </li>
          ))}
        </ul>
      </header>
      <main id="container" ref={container}>
        <div className="section home" id="home" style={{ padding: 100 }}>
          <div className="backgroundmap" />
          <h1 className="nes-container is-rounded lore">
            Aayush's Lore
            <img src="/legacy/img/sans.png" alt="" />
          </h1>
          <div className="content center">
            <p className="typewriter">Scroll further to start an adventure!</p>
          </div>
        </div>

        <div className="section about">
          <div className="content">
            Welcome to The Life of {profile.name}. Take a dive and learn more about my adventures so
            far!
          </div>
          <div className="backgroundmap">
            {tile('coinFull low', { transform: 'translateX(1000%)' })}
            {tile('brick low', { transform: 'translateX(1200%)' })}
            {tile('coinFull low', { transform: 'translateX(1298%)' })}
            {tile('brick low', { transform: 'translateX(1397%)' })}
            {tile('coinFull low', { transform: 'translateX(1495%)' })}
            {tile('brick low', { transform: 'translateX(1596%)' })}
            {tile('coinFull high', { transform: 'translateX(1400%)' })}
            {clouds('cloud-double')}
            {tile('hillLarge base')}
            {tile('bushTriple base', { transform: 'translateX(200%)' })}
            {tile('hillSmall base', { transform: 'translateX(400%)' })}
            {tile('bushSingle base', { transform: 'translateX(900%)' })}
            {tile('pipeVert base', { transform: 'translateY(-96px)', right: 0 }, 'pipe1')}
            {tile('bottomTile')}
          </div>
        </div>

        <div className="section about" id="about">
          <div className="content">
            <div className="nes-text text">
              <h1>About</h1>
              <div className="nes-container is-dark">
                <p>
                  Passionate Game Designer and Tech Enthusiast by choice. Hi! I am {profile.name}. I
                  am profoundly interested in learning new concepts and helping bring brainstorming
                  ideas to life. I specialize in Game Development, VR/AR Development and Full Stack
                  Web Development.
                </p>
              </div>
              <br />
              <div className="nes-container is-dark with-title">
                <p className="title">Things I do</p>
                <ul className="nes-list is-disc">
                  {thingsIDo.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div className="backgroundmap">
            {tile('bushTriple base', { transform: 'translateX(200%)' })}
            {clouds('cloud-triple')}
            {tile('hillLarge base', { transform: 'translateX(300%)' })}
            {tile(
              'pipeVert base',
              { transform: 'translateY(-96px)', right: 10, zIndex: 50 },
              'pipe2',
            )}
            {tile('bottomTile')}
          </div>
        </div>

        <div className="section work">
          <div className="content">
            <div className="nes-text text skills">
              <h1>Skills</h1>
              <p className="archive-note">
                Self-assessed levels, as published in the original portfolio.
              </p>
              <div className="skilltable">
                {legacySkills.map((g) => (
                  <div className="nes-container is-dark is-rounded with-title" key={g.title}>
                    <p className="title">{g.title}</p>
                    {g.items.map(([name, value, meter]) => (
                      <div key={name}>
                        <div>{name}</div>
                        <progress className={`nes-progress is-${meter}`} value={value} max={100}>
                          {value}%
                        </progress>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="backgroundmap">
            {tile('Ubrick base column', { transform: 'translateY(-110%)' })}
            {tile('UbottomTile')}
          </div>
        </div>

        <div className="section work" id="work">
          <div className="content">
            <div className="nes-text text center">
              <h1>Work</h1>
              <Slider />
            </div>
          </div>
          <div className="backgroundmap">
            {tile('Ubrick base column', { transform: 'translateY(-110%)', right: 0 })}
            {tile('UbottomTile')}
          </div>
        </div>

        <div className="section contact">
          <div className="content" />
          <div className="backgroundmap">
            {tile(
              'pipeVert base',
              { zIndex: 20, transform: 'translateY(-96px)', left: 20 },
              'pipe3',
            )}
            {clouds('cloud-triple')}
            {clouds('cloud-single', 'slow', '150%')}
            {tile('pipeVert base', { transform: 'translateY(-96px)', right: 0 }, 'pipe4')}
            {tile('brick low', { transform: 'translateX(1200%)' })}
            {tile('brick low', { transform: 'translateX(1298%)' })}
            {tile('coinFull low', { transform: 'translateX(1397%)' })}
            {tile('brick low', { transform: 'translateX(1495%)' })}
            {tile('bushSingle base', { transform: 'translateX(200%)' })}
            {tile('hillLarge base', { transform: 'translateX(200%) translateY(-50%)' })}
            {tile('bottomTile')}
          </div>
        </div>

        <div className="section contact" id="contact">
          <div className="content">
            <div className="nes-container is-rounded grow is-dark">
              <h2>Contact</h2>
              <p className="small">
                If you wish to work with me or have queries of any kind on my projects, feel free to
                contact me on any of these:
              </p>
              <ul className="nes-list is-disc">
                <li>
                  <a href="https://ayyshush.itch.io/">Itch.io</a>
                </li>
                <li>
                  <a href={profile.github}>Github</a>
                </li>
                {contactChannels.map((c) => (
                  <li key={c.href}>
                    <a href={c.href}>{c.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="backgroundmap">
            {tile('flagPole base', { transform: 'translateY(-79%)', zIndex: 5 })}
            {clouds('cloud-triple')}
            {clouds('cloud-single', 'slow', '150%')}
            {tile('hillLarge base', { transform: 'translateY(-50%)' })}
            {tile('bushTriple base', { transform: 'translateX(200%)' })}
            {tile('hillSmall base', { transform: 'translateX(400%)' })}
            {tile('bushSingle base', { transform: 'translateX(900%)' })}
            <button
              type="button"
              className="castle base"
              style={{ transform: 'translateY(-80%) translateX(250%)' }}
              onClick={() => castle.current?.showModal()}
              aria-label="Castle: contact me"
            >
              <span className="nes-balloon from-right">Click Me!</span>
            </button>
            {tile('pipeSet base', {
              transform: 'translateY(-70%) scaleX(-1)',
              zIndex: 500,
              right: 0,
            })}
            {tile('bottomTile')}
          </div>
        </div>
      </main>

      <dialog className="nes-dialog is-rounded" ref={castle}>
        <form method="dialog">
          <p className="title">Contact Me!</p>
          <div className="nes-field">
            <label htmlFor="name_field">Your name</label>
            <input type="text" id="name_field" className="nes-input" disabled />
          </div>
          <div className="nes-field">
            <label htmlFor="email_field">Your email address</label>
            <input type="email" id="email_field" className="nes-input" disabled />
          </div>
          <label htmlFor="textarea_field">Your message</label>
          <textarea id="textarea_field" className="nes-textarea" disabled />
          <p className="archive-note">
            This form is offline.{' '}
            {contactChannels.length
              ? `Reach me via ${contactChannels.map((c) => c.label).join(' or ')} in the Contact section.`
              : 'Contact details are not published yet.'}
          </p>
          <menu className="dialog-menu">
            <button className="nes-btn is-primary" type="button" disabled>
              Confirm
            </button>
            <button className="nes-btn" type="submit">
              Cancel
            </button>
          </menu>
        </form>
      </dialog>
    </>
  );
}

function Slider() {
  const ref = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const show = (i: number) => {
    setCurrent(i);
    const el = ref.current;
    el?.scrollTo({ left: i * (el.clientWidth + 20) });
  };
  return (
    <div className="slider nes-container is-rounded">
      {slides.map((s, i) => (
        <button
          key={s.n}
          type="button"
          className="slide-dot"
          aria-current={current === i}
          aria-label={`Slide ${s.n}: ${s.caption}`}
          onClick={() => show(i)}
        >
          {s.n}
        </button>
      ))}
      <div className="slides" ref={ref}>
        {slides.map((s) => (
          <div key={s.n}>
            <img src={`/legacy/slides/slide-${s.n}.jpg`} alt={s.caption} loading="lazy" />
            {s.badge &&
              (s.video ? (
                <a
                  href={s.video}
                  className={`nes-badge is-${s.tone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {s.badge}
                </a>
              ) : (
                <span className={`nes-badge is-${s.tone}`}>{s.badge}</span>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}
