import { useEffect, useRef, useState } from 'react';
import { BOOT_TRANSCRIPT, bootTimeline } from './bootScript';
import type { BootStyle } from './prefs';
import type { Sound } from './sound';

type Stage = 'choose' | BootStyle;

interface Props {
  start: Stage;
  sound: Sound;
  reducedMotion: boolean;
  onChoose: (style: BootStyle) => void;
  onDone: () => void;
}

const QUICK_MS = 900;

/**
 * The original BIOS loader. A desktop visit gets a boot menu (the click or key press that picks a
 * mode is the user gesture audio needs); classic then types the original commands with
 * keystroke sounds; quick prints them at once. Space skips at any point, as in the original.
 */
export function Boot({ start, sound, reducedMotion, onChoose, onDone }: Props) {
  const [stage, setStage] = useState<Stage>(start);
  const [text, setText] = useState('');
  const [soundOn, setSoundOn] = useState(sound.enabled);
  const first = useRef<HTMLButtonElement>(null);
  const done = useRef(onDone);
  done.current = onDone;

  const pick = (style: BootStyle) => {
    sound.unlock();
    onChoose(style);
    setStage(style);
  };
  const skip = () => {
    sound.unlock();
    sound.startAmbient();
    done.current();
  };

  useEffect(() => first.current?.focus(), []);

  // Space skips (original behaviour). In the menu, 1/2 or C/Q pick a mode.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'Escape') {
        e.preventDefault();
        skip();
      } else if (stage === 'choose' && (e.key === '1' || e.key.toLowerCase() === 'c'))
        pick('classic');
      else if (stage === 'choose' && (e.key === '2' || e.key.toLowerCase() === 'q')) pick('quick');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (stage === 'choose') return;
    const timers: number[] = [];
    const finish = () => {
      sound.startupThenAmbient();
      done.current();
    };
    if (stage === 'quick' || reducedMotion) {
      setText(BOOT_TRANSCRIPT);
      timers.push(window.setTimeout(finish, QUICK_MS));
    } else {
      setText('');
      const { steps, end } = bootTimeline();
      for (const s of steps)
        timers.push(
          window.setTimeout(() => {
            setText((t) => t + s.text);
            if (s.key) sound.key();
          }, s.at),
        );
      timers.push(window.setTimeout(finish, end));
    }
    return () => timers.forEach(clearTimeout);
  }, [stage, reducedMotion, sound]);

  return (
    <div className="loader" role="dialog" aria-modal="true" aria-label="Nostalgia OS boot">
      <div className="foreground">
        <h1> * * * Nostalgia OS * * * </h1>
        <h5 className="skip">
          Press Spacebar to skip{' '}
          <button type="button" className="boot-skip" onClick={skip}>
            Skip
          </button>
        </h5>
        <div className="ct">
          <p>
            BIOS v1.0.0
            <br />
            (C) Retro Computing Corporation
          </p>
          {stage === 'choose' ? (
            <div className="boot-menu">
              <p>Select boot mode:</p>
              <button type="button" onClick={() => pick('classic')} ref={first}>
                [1] Classic boot
              </button>
              <button type="button" onClick={() => pick('quick')}>
                [2] Quick boot
              </button>
              <label className="boot-sound">
                <input
                  type="checkbox"
                  checked={soundOn}
                  onChange={(e) => {
                    sound.setEnabled(e.target.checked);
                    setSoundOn(e.target.checked);
                  }}
                />{' '}
                Sound
              </label>
              <p className="boot-web">
                Short on time? <a href="/#main">Explore the portfolio</a>
              </p>
            </div>
          ) : (
            <div className="typewriter" aria-live="off">
              {text}
              <span className="caret" aria-hidden="true" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
