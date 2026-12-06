import { useSyncExternalStore } from 'react';
import { BOOT_STYLES, type BootStyle, usePrefs } from './prefs';

const BOOT_LABELS: Record<BootStyle, string> = {
  classic: 'Classic: the original BIOS sequence with typing and sound',
  quick: 'Quick: print the BIOS sequence at once',
};

export function ControlPanel() {
  const prefs = usePrefs();
  const { sound } = prefs;
  const soundOn = useSyncExternalStore(
    (fn) => sound.subscribe(fn),
    () => sound.enabled,
  );
  return (
    <div className="prose control-panel">
      <fieldset>
        <legend>Display</legend>
        <button type="button" className="button" onClick={() => prefs.open('themes')}>
          Open Themes
        </button>
      </fieldset>
      <fieldset>
        <legend>Startup</legend>
        {BOOT_STYLES.map((b) => (
          <label key={b}>
            <input
              type="radio"
              name="boot"
              value={b}
              checked={prefs.boot === b}
              onChange={() => prefs.setBoot(b)}
            />{' '}
            {BOOT_LABELS[b]}
          </label>
        ))}
        <button type="button" className="button" onClick={prefs.replayBoot}>
          Replay startup
        </button>
      </fieldset>
      <fieldset>
        <legend>Sound</legend>
        <label>
          <input
            type="checkbox"
            checked={soundOn}
            onChange={(e) => {
              sound.unlock();
              sound.setEnabled(e.target.checked);
            }}
          />{' '}
          Keystrokes, startup sound and dial-up ambience
        </label>
        <p className="small">Sound only starts after you click or press a key.</p>
      </fieldset>
      <p className="small muted">Preferences are saved in this browser only.</p>
    </div>
  );
}
