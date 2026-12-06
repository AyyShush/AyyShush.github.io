import {
  type MouseEvent,
  useEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { OsMark } from '../components/OsMark';
import {
  applyStep,
  type BootPhase,
  type BootStep,
  type BootStyle,
  type BootView,
  bootRun,
  MENU_VIEW,
} from './machine';
import type { Sound } from './sound';
import { useMedia } from './useMedia';

export interface BootEventDetail {
  phase: BootPhase;
  mode: BootStyle | null;
  variant: Variant;
  skipped?: boolean;
}
/** Fired on window for every phase change, so tests and wrappers can observe the run. */
export const BOOT_EVENT = 'nos:boot';

type Variant = 'inline' | 'overlay';
type Action = { type: 'step'; step: BootStep } | { type: 'reset' };

const view = (v: BootView, a: Action): BootView =>
  a.type === 'reset' ? MENU_VIEW : applyStep(v, a.step);

const LABELS: Record<BootStyle, { title: string; note: string }> = {
  classic: { title: 'Classic boot', note: 'the original sequence, about 25 s' },
  quick: { title: 'Quick boot', note: 'about 2 s' },
};

interface Props {
  /** inline: in the root page's flow, taking over the screen while running. overlay: /desktop/. */
  variant: Variant;
  sound: Sound;
  /** The saved choice: highlighted only, never started without an explicit choice. */
  preferred: BootStyle | null;
  /** Start this mode at once (an explicit ?boot= link). */
  autostart?: BootStyle;
  onPick: (mode: BootStyle) => void;
  onDone: (skipped: boolean) => void;
  /** Called when the BIOS takes over or releases the screen. */
  onTakeover?: (on: boolean) => void;
}

const interactive = (t: EventTarget | null) =>
  t instanceof Element && !!t.closest('a, button, input, select, textarea, [contenteditable]');

/**
 * The one Nostalgia OS BIOS, shared by the root page, a plain /desktop/ visit and Restart.
 * menu -> POST -> original command sequence -> loading splash -> done. Classic and Quick run
 * different timelines (see machine.ts); Skip finishes at once from any stage and Cancel returns
 * to the menu. Only one run exists at a time: starting, skipping, cancelling or unmounting
 * clears every pending timer.
 */
export function BootScreen({
  variant,
  sound,
  preferred,
  autostart,
  onPick,
  onDone,
  onTakeover,
}: Props) {
  const [v, dispatch] = useReducer(view, MENU_VIEW);
  const [run, setRun] = useState<{ mode: BootStyle; id: number } | null>(
    autostart ? { mode: autostart, id: 1 } : null,
  );
  const [finished, setFinished] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)');
  const soundOn = useSyncExternalStore(
    (fn) => sound.subscribe(fn),
    () => sound.enabled,
    () => false,
  );
  const [ready, setReady] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  /** The mode whose option started the run, to put focus back on it after Cancel. */
  const opener = useRef<BootStyle | null>(null);
  const screen = useRef<HTMLDivElement>(null);
  const visible = useRef(true);
  const latest = useRef({ onDone, variant, mode: run?.mode ?? null });
  latest.current = { onDone, variant, mode: run?.mode ?? null };
  const running = run !== null || finished;
  const takeover = variant === 'overlay' || running;

  const emit = (phase: BootPhase, mode: BootStyle | null, skipped?: boolean) =>
    window.dispatchEvent(
      new CustomEvent<BootEventDetail>(BOOT_EVENT, {
        detail: { phase, mode, variant: latest.current.variant, skipped },
      }),
    );

  const start = (mode: BootStyle) => {
    sound.unlock();
    onPick(mode);
    opener.current = mode;
    setFinished(false);
    setRun((r) => ({ mode, id: (r?.id ?? 0) + 1 }));
  };
  const finish = (skipped: boolean) => {
    const { mode } = latest.current;
    setRun(null);
    setFinished(true);
    emit('done', mode, skipped);
    latest.current.onDone(skipped);
  };
  const skip = () => {
    sound.unlock();
    finish(true);
  };
  const reset = () => {
    setRun(null);
    setFinished(false);
    dispatch({ type: 'reset' });
  };
  const cancel = () => {
    sound.stop();
    reset();
    emit('menu', null);
  };

  // After Cancel, the menu is back: return focus to the option that started the run.
  useEffect(() => {
    if (running || !opener.current) return;
    ref.current?.querySelector<HTMLElement>(`.boot-option[data-mode="${opener.current}"]`)?.focus();
    opener.current = null;
  }, [running]);

  useEffect(() => setReady(true), []);

  // Keep the newest line in view, as a terminal does.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the transcript grows
  useEffect(() => {
    const el = screen.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [v.text, v.post]);

  // Back/forward cache: a page restored after the hand-off shows the menu, not a frozen run.
  // biome-ignore lint/correctness/useExhaustiveDependencies: reset only calls state setters
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) reset();
    };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  const takeoverCb = useRef(onTakeover);
  takeoverCb.current = onTakeover;
  useEffect(() => {
    takeoverCb.current?.(takeover);
  }, [takeover]);

  // The run itself: one timer per step, all cleared when the run changes or ends. finish and
  // emit only read refs, so the run restarts only when a new run is chosen.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(() => {
    if (!run) return;
    dispatch({ type: 'reset' });
    const { steps } = bootRun(run.mode, { reducedMotion });
    const timers = steps.map((s) =>
      window.setTimeout(() => {
        if (s.kind === 'phase' && s.phase === 'done') return finish(false);
        dispatch({ type: 'step', step: s });
        if (s.kind === 'phase') emit(s.phase, run.mode);
        if (s.kind === 'text' && s.key) sound.key();
      }, s.at),
    );
    return () => timers.forEach(clearTimeout);
  }, [run, reducedMotion, sound]);

  // Keyboard: Space skips and Escape cancels while running; in the menu, 1 and 2 pick a mode
  // and Space skips only when focus is inside the BIOS, so page scrolling is never stolen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const inside = !!ref.current?.contains(e.target as Node);
      const context =
        running ||
        variant === 'overlay' ||
        inside ||
        (e.target === document.body && visible.current);
      if (!context) return;
      if (run !== null && e.key === 'Escape') {
        e.preventDefault();
        cancel();
      } else if (
        e.code === 'Space' &&
        !finished &&
        (run !== null || inside) &&
        !interactive(e.target)
      ) {
        e.preventDefault();
        skip();
      } else if (!running && (e.key === '1' || e.key === '2')) {
        e.preventDefault();
        start(e.key === '1' ? 'classic' : 'quick');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Focus the BIOS when it takes over the screen, so keys and screen readers land in it.
  useEffect(() => {
    if (takeover) ref.current?.focus({ preventScroll: true });
  }, [takeover]);

  // In the root page, pause the caret when the BIOS is scrolled out of view.
  useEffect(() => {
    const el = ref.current;
    if (variant !== 'inline' || !el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.intersectionRatio >= 0.5;
        setOffscreen(!e.isIntersecting);
      },
      { threshold: [0, 0.5] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [variant]);

  const option = (mode: BootStyle) => (
    <a
      href={`/desktop/?boot=${mode}`}
      className={`boot-option${preferred === mode ? ' is-preferred' : ''}`}
      data-mode={mode}
      onClick={(e: MouseEvent) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        start(mode);
      }}
    >
      [{mode === 'classic' ? 1 : 2}] {LABELS[mode].title}{' '}
      <span className="boot-note">
        ({LABELS[mode].note}
        {preferred === mode ? ', last used' : ''})
      </span>
    </a>
  );

  const cls = [
    'bios',
    `bios-${variant}`,
    takeover && 'is-takeover',
    offscreen && 'is-offscreen',
    reducedMotion && 'is-reduced',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={ref}
      className={cls}
      data-phase={v.phase}
      data-mode={run?.mode}
      tabIndex={-1}
      {...(takeover
        ? { role: 'dialog', 'aria-modal': true, 'aria-label': 'Nostalgia OS boot' }
        : { role: 'region', 'aria-label': 'Nostalgia OS boot' })}
    >
      {v.phase === 'splash' ? (
        <div className="bios-splash" role="status">
          <OsMark size={72} />
          <p className="bios-splash-title">
            Nostalgia <b>OS</b>
          </p>
          <div className="bios-splash-bar" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <p className="bios-splash-note">Starting up</p>
          <button type="button" className="bios-splash-skip" onClick={skip}>
            Skip
          </button>
        </div>
      ) : (
        <div className="foreground" ref={screen}>
          <p className="bios-title"> * * * Nostalgia OS * * * </p>
          <p className="skip">
            Press Spacebar to skip{' '}
            <button type="button" className="boot-skip" onClick={skip}>
              Skip
            </button>
            {run !== null && (
              <button type="button" className="boot-skip" onClick={cancel}>
                Cancel
              </button>
            )}
          </p>
          <div className="ct">
            <p>
              BIOS v1.0.0
              <br />
              (C) Retro Computing Corporation
            </p>
            {running ? (
              <>
                <pre className="bios-post">{v.post.join('\n')}</pre>
                {v.phase !== 'post' && (
                  <div className="typewriter">
                    {v.text}
                    <span className="caret" aria-hidden="true" />
                  </div>
                )}
              </>
            ) : (
              <div className="boot-menu">
                <p>
                  Select boot mode:
                  <span className="caret" aria-hidden="true" />
                </p>
                {option('classic')}
                {option('quick')}
                <label className="boot-sound">
                  <input
                    type="checkbox"
                    checked={soundOn}
                    disabled={!ready}
                    onChange={(e) => {
                      sound.unlock();
                      sound.setEnabled(e.target.checked);
                    }}
                  />{' '}
                  Sound: keystrokes, startup and dial-up
                </label>
                {variant === 'inline' ? (
                  <p className="boot-web">
                    Or <a href="#main">scroll down for the portfolio</a>
                  </p>
                ) : (
                  <p className="boot-web">
                    Short on time? <a href="/">Open the Web edition</a>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
      {variant === 'inline' && !takeover && (
        <a className="bios-scroll" href="#main">
          <span aria-hidden="true">▼</span>
          <span className="visually-hidden">Scroll to the portfolio</span>
        </a>
      )}
    </div>
  );
}
