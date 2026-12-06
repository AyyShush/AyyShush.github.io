import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { NavigateContext } from '../components/AppLink';
import { OsMark } from '../components/OsMark';
import { load, save } from '../lib/storage';
import { APPS, resolveWindow, SHORTCUTS, windowIdForPath } from './apps';
import { Boot } from './Boot';
import { BOOT_STYLES, type BootStyle, PrefsContext, THEME_IDS, type ThemeId } from './prefs';
import { Window } from './Window';
import { initialState, reducer, topWindow } from './windows';
import '../styles/desktop.css';

const viewport = () => ({ width: window.innerWidth, height: window.innerHeight });
const BOOT_SEEN = 'nos.bootSeen';

function useMedia(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}

function shouldBoot(style: BootStyle) {
  if (style === 'off' || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return false;
  try {
    return !sessionStorage.getItem(BOOT_SEEN);
  } catch {
    return true;
  }
}

const pathFromHash = () => decodeURIComponent(window.location.hash.slice(1)) || null;

export default function Desktop() {
  const [state, dispatch] = useReducer(reducer, viewport(), initialState);
  const mobile = useMedia('(max-width: 767px)');
  const [theme, setThemeState] = useState<ThemeId>(() => load('nos.theme', THEME_IDS, 'default'));
  const [boot, setBootState] = useState<BootStyle>(() => load('nos.boot', BOOT_STYLES, 'classic'));
  const [booting, setBooting] = useState(() => shouldBoot(boot));
  const [startOpen, setStartOpen] = useState(false);
  const startRef = useRef<HTMLDivElement>(null);

  const open = useCallback((id: string, push = true) => {
    const target = resolveWindow(id);
    if (!target) return false;
    dispatch({ type: 'open', spec: target.spec });
    setStartOpen(false);
    if (push && target.href && pathFromHash() !== target.href) {
      history.pushState(null, '', `#${target.href}`);
    }
    return true;
  }, []);

  // Deep links: /desktop/#/projects/observatory/ opens that window; back/forward follow the hash.
  useEffect(() => {
    const fromHash = () => {
      const id = windowIdForPath(pathFromHash() ?? '');
      if (id) open(id, false);
    };
    if (!windowIdForPath(pathFromHash() ?? '')) open('about', false);
    fromHash();
    window.addEventListener('hashchange', fromHash);
    window.addEventListener('popstate', fromHash);
    return () => {
      window.removeEventListener('hashchange', fromHash);
      window.removeEventListener('popstate', fromHash);
    };
  }, [open]);

  useEffect(() => {
    const onResize = () => dispatch({ type: 'viewport', viewport: viewport() });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (theme === 'default') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Close the Start menu on Escape or an outside click.
  useEffect(() => {
    if (!startOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStartOpen(false);
        startRef.current?.querySelector<HTMLButtonElement>('.start-button')?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!startRef.current?.contains(e.target as Node)) setStartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    startRef.current?.querySelector<HTMLElement>('.start-menu a, .start-menu button')?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [startOpen]);

  const finishBoot = useCallback(() => {
    setBooting(false);
    try {
      sessionStorage.setItem(BOOT_SEEN, '1');
    } catch {
      // ignore
    }
  }, []);

  const prefs = useMemo(
    () => ({
      theme,
      boot,
      setTheme: (t: ThemeId) => {
        setThemeState(t);
        save('nos.theme', t);
      },
      setBoot: (b: BootStyle) => {
        setBootState(b);
        save('nos.boot', b);
      },
      replayBoot: () => setBooting(true),
    }),
    [theme, boot],
  );

  const navigate = useCallback(
    (href: string) => {
      const id = windowIdForPath(href);
      return id ? open(id) : false;
    },
    [open],
  );

  const top = topWindow(state);
  const shown = mobile ? state.windows.filter((w) => w.id === top?.id) : state.windows;

  return (
    <PrefsContext.Provider value={prefs}>
      <NavigateContext.Provider value={navigate}>
        {booting && boot !== 'off' && <Boot style={boot} onDone={finishBoot} />}
        <div className="os" inert={booting}>
          <a className="skip-link" href="/">
            Switch to the Web edition
          </a>
          <h1 className="visually-hidden">Nostalgia OS desktop: Aayush Shukla's portfolio</h1>
          <nav className="desktop-icons" aria-label="Desktop">
            <ul>
              {APPS.map((app) => (
                <li key={app.id}>
                  <button type="button" className="desktop-icon" onClick={() => open(app.id)}>
                    <img src={app.icon} alt="" width={48} height={48} />
                    <span>{app.title}</span>
                  </button>
                </li>
              ))}
              {SHORTCUTS.map((s) => (
                <li key={s.href}>
                  <a
                    className="desktop-icon"
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img src={s.icon} alt="" width={48} height={48} />
                    <span>{s.title}</span>
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
              <li>
                <a className="desktop-icon" href="/">
                  <OsMark size={48} />
                  <span>Web edition</span>
                </a>
              </li>
            </ul>
          </nav>

          {shown.map((w) => (
            <Window
              key={w.id}
              win={w}
              active={w.id === top?.id}
              mobile={mobile}
              dispatch={dispatch}
            >
              {resolveWindow(w.id)?.render()}
            </Window>
          ))}

          <footer className="os-taskbar">
            <div className="start" ref={startRef}>
              <button
                type="button"
                className="start-button"
                aria-expanded={startOpen}
                aria-controls="start-menu"
                onClick={() => setStartOpen((o) => !o)}
              >
                <OsMark /> Start
              </button>
              {startOpen && (
                <div className="start-menu window" id="start-menu">
                  <div className="start-menu-side" aria-hidden="true">
                    Nostalgia OS
                  </div>
                  <ul>
                    {APPS.map((app) => (
                      <li key={app.id}>
                        <button type="button" onClick={() => open(app.id)}>
                          <img src={app.icon} alt="" width={24} height={24} /> {app.title}
                        </button>
                      </li>
                    ))}
                    <li className="separator">
                      <a href="/">
                        <OsMark size={24} /> Web edition
                      </a>
                    </li>
                  </ul>
                </div>
              )}
            </div>
            <ul className="task-buttons" aria-label="Open windows">
              {state.windows.map((w) => {
                const active = w.id === top?.id;
                return (
                  <li key={w.id}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        dispatch(
                          active ? { type: 'minimise', id: w.id } : { type: 'focus', id: w.id },
                        )
                      }
                    >
                      <img src={w.icon} alt="" width={16} height={16} />
                      <span>{w.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <Clock />
          </footer>
        </div>
      </NavigateContext.Provider>
    </PrefsContext.Provider>
  );
}

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="tray">
      <time
        dateTime={now.toISOString()}
        title={now.toLocaleDateString('en-GB', { dateStyle: 'full' })}
      >
        {now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
      </time>
    </div>
  );
}
