import {
  type CSSProperties,
  memo,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { BootScreen } from '../boot/BootScreen';
import { consumeHandoff, type DesktopEntry, desktopEntry } from '../boot/handoff';
import { Sound } from '../boot/sound';
import { useMedia } from '../boot/useMedia';
import { NavigateContext } from '../components/AppLink';
import { load, loadList, save } from '../lib/storage';
import {
  EXTRA_ICONS,
  type Launcher,
  ORIGINAL_ICONS,
  resolveWindow,
  routeTarget,
  START_ITEMS,
  windowIdForPath,
} from './apps';
import { browser } from './browser';
import { GADGET_IDS, type GadgetId, Gadgets } from './Gadgets';
import { iconHandlers } from './iconHandlers';
import { BOOT_STYLES, type BootStyle, PrefsContext, THEME_IDS, type ThemeId } from './prefs';
import { Window } from './Window';
import { initialState, reducer, topWindow } from './windows';
import '../styles/boot.css';
import '../styles/desktop.css';

const viewport = () => ({ width: window.innerWidth, height: window.innerHeight });

const pathFromHash = () => {
  try {
    return decodeURIComponent(window.location.hash.slice(1)) || null;
  } catch {
    return null; // malformed escape in a hand-typed link
  }
};

/** Read once per page load: the hand-off token is single use. */
const ENTRY: DesktopEntry = desktopEntry(
  window.location.search,
  !!windowIdForPath(pathFromHash() ?? ''),
  consumeHandoff(),
);

export default function Desktop() {
  const [state, dispatch] = useReducer(reducer, viewport(), initialState);
  const mobile = useMedia('(max-width: 767px)');
  const sound = useMemo(() => new Sound(), []);
  const soundOn = useSyncExternalStore(
    (fn) => sound.subscribe(fn),
    () => sound.enabled,
  );
  const [theme, setThemeState] = useState<ThemeId>(() => load('nos.theme', THEME_IDS, 'default'));
  // The saved boot mode, if any: the BIOS highlights it; Control Panel shows Classic by default.
  const [savedBoot, setSavedBoot] = useState(
    () => load('nos.boot', BOOT_STYLES, '' as BootStyle) || null,
  );
  const boot = savedBoot ?? 'classic';
  // Desktop gadgets switched on in Control Panel; the status gadget is on until turned off.
  const [gadgets, setGadgetsState] = useState<GadgetId[]>(() =>
    loadList('nos.gadgets', GADGET_IDS, ['status']),
  );
  // The BIOS shows on every plain visit; deep links, ?boot=skip and a root hand-off go straight
  // to the desktop. `run` starts an explicitly chosen mode (the root page's no-JS links).
  const [stage, setStage] = useState<{ autostart?: BootStyle; id: number } | null>(() =>
    ENTRY.kind === 'desktop'
      ? null
      : { autostart: ENTRY.kind === 'run' ? ENTRY.mode : undefined, id: 0 },
  );
  const [startOpen, setStartOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const startRef = useRef<HTMLDivElement>(null);

  // Opening a routed window writes its path to the hash. The hash listener is idempotent, so
  // back/forward and deep links (/desktop/#/projects/observatory/) take the same path.
  const open = useCallback((id: string) => {
    const target = routeTarget(id);
    const t = target && resolveWindow(target.window);
    if (!target || !t) return false;
    if (target.page) browser.go(target.page);
    const vp = viewport();
    const size = t.size?.(vp.width, vp.height);
    dispatch({ type: 'open', spec: { id: t.id, title: t.title, icon: t.icon, ...size } });
    setStartOpen(false);
    setMenu(null);
    // Site paths are deep links: keep the address in step (Internet Explorer updates it too).
    if (id.startsWith('/') && !id.startsWith('/desktop/') && pathFromHash() !== id)
      window.location.hash = id;
    return true;
  }, []);
  const close = useCallback((id: string) => dispatch({ type: 'close', id }), []);

  const launch = useCallback(
    (l: Launcher) => {
      if (l.launch.kind === 'window') open(l.launch.id);
      else if (l.launch.newTab) window.open(l.launch.href, '_blank', 'noopener');
      else window.location.href = l.launch.href;
    },
    [open],
  );

  useEffect(() => {
    const fromHash = () => {
      const path = pathFromHash();
      if (path) open(path);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, [open]);

  useEffect(() => {
    const onResize = () => dispatch({ type: 'viewport', viewport: viewport() });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Any click or key press counts as the gesture browsers require before audio may play.
  useEffect(() => {
    const unlock = () => sound.unlock();
    window.addEventListener('pointerdown', unlock, { capture: true });
    window.addEventListener('keydown', unlock, { capture: true });
    return () => {
      window.removeEventListener('pointerdown', unlock, { capture: true });
      window.removeEventListener('keydown', unlock, { capture: true });
      sound.stop();
    };
  }, [sound]);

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
    startRef.current?.querySelector<HTMLElement>('.start-menu button')?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [startOpen]);

  // Drop ?boot= so a refresh offers the menu again instead of re-running the same mode.
  useEffect(() => {
    if (window.location.search)
      history.replaceState(history.state, '', window.location.pathname + window.location.hash);
  }, []);

  // A boot finished on the root page: startup sound (or just the ambience after a skip). The
  // gesture was on the previous page, so the browser may refuse; the next gesture retries.
  useEffect(() => {
    if (ENTRY.kind !== 'desktop' || !ENTRY.handoff) return;
    sound.unlock();
    if (ENTRY.handoff === 'done') sound.startupThenAmbient();
    else sound.startAmbient();
  }, [sound]);

  const finishBoot = useCallback(
    (skipped: boolean) => {
      setStage(null);
      if (skipped) sound.startAmbient();
      else sound.startupThenAmbient();
    },
    [sound],
  );

  const prefs = useMemo(
    () => ({
      theme,
      boot,
      sound,
      open,
      close,
      setTheme: (t: ThemeId) => {
        setThemeState(t);
        save('nos.theme', t);
      },
      setBoot: (b: BootStyle) => {
        setSavedBoot(b);
        save('nos.boot', b);
      },
      gadgets,
      setGadgets: (ids: GadgetId[]) => {
        setGadgetsState(ids);
        save('nos.gadgets', ids.join(','));
      },
      restart: () => {
        sound.stop();
        dispatch({ type: 'reset' });
        browser.reset();
        setStartOpen(false);
        setMenu(null);
        setSelected(null);
        if (window.location.hash) history.pushState(null, '', window.location.pathname);
        setStage((s) => ({ id: (s?.id ?? 0) + 1 }));
      },
    }),
    [theme, boot, gadgets, sound, open, close],
  );

  const navigate = useCallback((href: string) => open(href), [open]);

  // Desktop-only context menu: right-click, long-press or Shift+F10 on the desktop itself.
  // Windows, the taskbar and text keep the browser's own menu.
  const onDesktopContext = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.os-window, .taskbar, input, textarea, a')) return;
    e.preventDefault();
    setStartOpen(false);
    setMenu({ x: e.clientX, y: e.clientY });
  };
  const onDesktopKey = (e: React.KeyboardEvent) => {
    if ((e.key === 'F10' && e.shiftKey) || e.key === 'ContextMenu') {
      if ((e.target as HTMLElement).closest('.os-window, .taskbar')) return;
      e.preventDefault();
      const r = (e.target as HTMLElement).getBoundingClientRect();
      setMenu({ x: r.left + 20, y: r.top + 20 });
    }
  };
  const longPress = useRef<number>(0);
  const onDesktopPointerDown = (e: React.PointerEvent) => {
    if (menu && !(e.target as HTMLElement).closest('.context-menu')) setMenu(null);
    if ((e.target as HTMLElement).closest('.icon')) return;
    setSelected(null);
    if (e.pointerType !== 'touch' || (e.target as HTMLElement).closest('.os-window')) return;
    const { clientX: x, clientY: y } = e;
    longPress.current = window.setTimeout(() => setMenu({ x, y }), 550);
  };
  const cancelLongPress = () => clearTimeout(longPress.current);

  const top = topWindow(state);
  const icon = (l: Launcher) => (
    <li key={l.label}>
      <button
        type="button"
        className={`icon${selected === l.label ? ' selected' : ''}`}
        {...iconHandlers(
          () => launch(l),
          () => setSelected((s) => (s === l.label ? null : l.label)),
        )}
      >
        <img src={l.icon} alt="" width={64} height={64} />
        <span className="icon-text">{l.label}</span>
      </button>
    </li>
  );

  return (
    <PrefsContext.Provider value={prefs}>
      <NavigateContext.Provider value={navigate}>
        {stage && (
          <BootScreen
            key={stage.id}
            variant="overlay"
            sound={sound}
            preferred={savedBoot}
            autostart={stage.autostart}
            onPick={prefs.setBoot}
            onDone={finishBoot}
          />
        )}
        {/* biome-ignore lint/a11y/noStaticElementInteractions: desktop surface; the menu also opens with Shift+F10 */}
        <div
          className="os"
          inert={stage !== null}
          onContextMenu={onDesktopContext}
          onKeyDown={onDesktopKey}
          onPointerDown={onDesktopPointerDown}
          onPointerUp={cancelLongPress}
          onPointerMove={cancelLongPress}
          onPointerCancel={cancelLongPress}
        >
          <a className="skip-link" href="/">
            Switch to the Web edition
          </a>
          <h1 className="visually-hidden">Nostalgia OS desktop: Aayush Shukla's portfolio</h1>
          <nav className="desktop" aria-label="Desktop">
            <ul>
              {ORIGINAL_ICONS.map(icon)}
              {EXTRA_ICONS.map(icon)}
            </ul>
          </nav>

          {!mobile && <Gadgets ids={gadgets} />}

          {menu && <ContextMenu at={menu} open={open} onClose={() => setMenu(null)} />}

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

          <footer className="taskbar">
            <div className="start" ref={startRef}>
              <button
                type="button"
                className={`start-button${startOpen ? ' selected' : ''}`}
                aria-expanded={startOpen}
                aria-controls="startMenu"
                onClick={() => setStartOpen((o) => !o)}
              >
                <img className="start-button-icon" src="/icons/start-logo.png" alt="" />
                <span className="start-button-text">Start</span>
              </button>
              {startOpen && (
                <div className="start-menu" id="startMenu">
                  <div className="start-menu-side-panel" aria-hidden="true">
                    <div className="start-menu-header">Nostalgia OS</div>
                  </div>
                  <ul className="start-menu-items">
                    {[...START_ITEMS, ...EXTRA_ICONS].map((l) => (
                      <li key={l.label}>
                        <button type="button" onClick={() => launch(l)}>
                          <img src={l.icon} alt="" /> {l.label}
                        </button>
                      </li>
                    ))}
                    <li>
                      <button type="button" onClick={() => open('taskmgr')}>
                        <img src="/icons/computer.svg" alt="" /> Task Manager
                      </button>
                    </li>
                    <li className="start-menu-restart">
                      <button type="button" onClick={prefs.restart}>
                        <img src="/icons/start-logo.png" alt="" /> Restart
                      </button>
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
            <div className="taskbar-notification-area">
              <button
                type="button"
                className="mute-button"
                aria-pressed={!soundOn}
                aria-label={soundOn ? 'Mute sound' : 'Turn sound on'}
                onClick={() => {
                  sound.unlock();
                  sound.setEnabled(!soundOn);
                  if (!soundOn) sound.startAmbient();
                }}
              >
                <img
                  src={soundOn ? '/icons/speaker-rays.png' : '/icons/speaker-muted.png'}
                  alt=""
                  width={16}
                  height={16}
                />
              </button>
              <Clock />
            </div>
          </footer>
        </div>
      </NavigateContext.Provider>
    </PrefsContext.Provider>
  );
}

/** Content depends only on the id, so dragging or focusing a window never re-renders it. */
const WindowContent = memo(function WindowContent({ id }: { id: string }) {
  return (
    <Suspense fallback={<p className="window-loading">Loading…</p>}>
      {resolveWindow(id)?.render()}
    </Suspense>
  );
});

const MENU = [
  { id: 'about', label: 'About' },
  { id: 'themes', label: 'Themes' },
  { id: 'format', label: 'Format C:\\>', danger: true },
];

function ContextMenu({
  at,
  open,
  onClose,
}: {
  at: { x: number; y: number };
  open: (id: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector('button')?.focus();
  }, []);
  const style: CSSProperties = {
    left: Math.min(at.x, window.innerWidth - 160),
    top: Math.min(at.y, window.innerHeight - 140),
  };
  return (
    <div className="context-menu" style={style}>
      <div
        role="menu"
        aria-label="Desktop"
        ref={ref}
        onKeyDown={(e) => {
          const items = [...(ref.current?.querySelectorAll('button') ?? [])];
          const i = items.indexOf(document.activeElement as HTMLButtonElement);
          if (e.key === 'Escape' || e.key === 'Tab') {
            e.preventDefault();
            onClose();
          } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const d = e.key === 'ArrowDown' ? 1 : -1;
            items[(i + d + items.length) % items.length]?.focus();
          }
        }}
      >
        {MENU.map((m) => (
          <button
            key={m.id}
            type="button"
            role="menuitem"
            className={m.danger ? 'danger' : undefined}
            onClick={() => open(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  // Same formats as the original taskbar: "11:34 AM" over "Sunday, December 6".
  return (
    <div className="clock-calendar-container">
      <time className="clock" dateTime={now.toISOString()}>
        {now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
      </time>
      <div className="calendar">
        {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
      </div>
    </div>
  );
}
