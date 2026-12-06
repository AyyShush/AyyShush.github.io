import { memo, useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { AppLink, NavigateContext } from '../components/AppLink';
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

const shouldBoot = (style: BootStyle) =>
  style !== 'off' &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
  load(BOOT_SEEN, ['1'], '' as '1', true) !== '1';

const pathFromHash = () => {
  try {
    return decodeURIComponent(window.location.hash.slice(1)) || null;
  } catch {
    return null; // malformed escape in a hand-typed link
  }
};

export default function Desktop() {
  const [state, dispatch] = useReducer(reducer, viewport(), initialState);
  const mobile = useMedia('(max-width: 767px)');
  const [theme, setThemeState] = useState<ThemeId>(() => load('nos.theme', THEME_IDS, 'default'));
  const [boot, setBootState] = useState<BootStyle>(() => load('nos.boot', BOOT_STYLES, 'classic'));
  const [booting, setBooting] = useState(() => shouldBoot(boot));
  const [startOpen, setStartOpen] = useState(false);
  const startRef = useRef<HTMLDivElement>(null);

  // Opening a routed window writes its path to the hash. The hash listener is idempotent, so
  // back/forward and deep links (/desktop/#/projects/observatory/) take the same path.
  const open = useCallback((id: string) => {
    const target = resolveWindow(id);
    if (!target) return false;
    dispatch({ type: 'open', spec: { id: target.id, title: target.title, icon: target.icon } });
    setStartOpen(false);
    if (target.id.startsWith('/') && pathFromHash() !== target.id) window.location.hash = target.id;
    return true;
  }, []);

  useEffect(() => {
    const fromHash = () => {
      const id = windowIdForPath(pathFromHash() ?? '');
      if (id) open(id);
    };
    open(windowIdForPath(pathFromHash() ?? '') ?? '/about/');
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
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
    save(BOOT_SEEN, '1', true);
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

  const navigate = useCallback((href: string) => open(windowIdForPath(href) ?? ''), [open]);

  const top = topWindow(state);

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
                  <AppLink className="desktop-icon" href={s.href}>
                    <img src={s.icon} alt="" width={48} height={48} />
                    <span>{s.title}</span>
                  </AppLink>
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

          {state.windows.map((w) => (
            <Window
              key={w.id}
              win={w}
              active={w.id === top?.id}
              mobile={mobile}
              dispatch={dispatch}
            >
              <WindowContent id={w.id} />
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

/** Content depends only on the id, so dragging or focusing a window never re-renders it. */
const WindowContent = memo(function WindowContent({ id }: { id: string }) {
  return <>{resolveWindow(id)?.render()}</>;
});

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
