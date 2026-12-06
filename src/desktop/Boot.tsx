import { useEffect, useRef, useState } from 'react';
import { OsMark } from '../components/OsMark';
import type { BootStyle } from './prefs';

const CLASSIC_LINES = [
  ['> load_disk', '[OK]'],
  ['> load_nostalgia_os', '[OK]'],
  ['> load_user guest', '[OK]'],
  ['> start_desktop', ''],
];
const CLASSIC_MS = 2600;
const QUICK_MS = 1100;

/** Short, skippable startup. Never shown when the visitor prefers reduced motion. */
export function Boot({ style, onDone }: { style: Exclude<BootStyle, 'off'>; onDone: () => void }) {
  const [shown, setShown] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const total = style === 'classic' ? CLASSIC_MS : QUICK_MS;
    const steps = style === 'classic' ? CLASSIC_LINES.length : 10;
    const tick = setInterval(() => setShown((n) => n + 1), total / (steps + 1));
    const end = setTimeout(() => done.current(), total);
    const onKey = (e: KeyboardEvent) => {
      if (['Space', 'Enter', 'Escape'].includes(e.code)) {
        e.preventDefault();
        done.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearInterval(tick);
      clearTimeout(end);
      window.removeEventListener('keydown', onKey);
    };
  }, [style]);

  return (
    <div className={`boot boot-${style}`} role="status" aria-label="Nostalgia OS is starting">
      {style === 'classic' ? (
        <div className="boot-text">
          <p>* * * Nostalgia OS * * *</p>
          <p>
            BIOS v2.0
            <br />
            (C) Aayush Shukla
          </p>
          {CLASSIC_LINES.slice(0, shown).map(([cmd, res]) => (
            <p key={cmd}>
              {cmd} {res}
            </p>
          ))}
        </div>
      ) : (
        <div className="boot-splash">
          <OsMark size={64} />
          <p>Nostalgia OS</p>
          <div className="progress" aria-hidden="true">
            <span style={{ width: `${Math.min(100, shown * 10)}%` }} />
          </div>
        </div>
      )}
      <button type="button" className="button boot-skip" onClick={() => done.current()}>
        Skip to desktop
      </button>
    </div>
  );
}
