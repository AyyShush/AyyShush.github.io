import { useSyncExternalStore } from 'react';
import { Tabs } from './apps/Tabs';
import { GADGETS } from './Gadgets';
import { BOOT_STYLES, type BootStyle, THEMES, usePrefs } from './prefs';

const BOOT_LABELS: Record<BootStyle, string> = {
  classic: 'Classic: power-on test, the original BIOS sequence typed out, then the loading screen',
  quick: 'Quick: a short summary and the loading screen, about 2 seconds',
};

/** Control Panel: grouped native settings for display, gadgets, startup and sound. */
export function ControlPanel() {
  const prefs = usePrefs();
  const { sound } = prefs;
  const soundOn = useSyncExternalStore(
    (fn) => sound.subscribe(fn),
    () => sound.enabled,
  );
  const theme = THEMES.find((t) => t.id === prefs.theme);
  return (
    <div className="xp-dialog control-panel">
      <Tabs
        id="control"
        tabs={[
          {
            label: 'Display',
            body: (
              <fieldset className="xp-group">
                <legend>Desktop theme</legend>
                <p>Current theme: {theme?.label}</p>
                <button type="button" className="xp-button" onClick={() => prefs.open('themes')}>
                  Open Themes
                </button>
              </fieldset>
            ),
          },
          {
            label: 'Gadgets',
            body: (
              <fieldset className="xp-group">
                <legend>Desktop gadgets</legend>
                {GADGETS.map((g) => (
                  <label key={g.id} className="block">
                    <input
                      type="checkbox"
                      checked={prefs.gadgets.includes(g.id)}
                      onChange={(e) =>
                        prefs.setGadgets(
                          GADGETS.map((x) => x.id).filter((id) =>
                            id === g.id ? e.target.checked : prefs.gadgets.includes(id),
                          ),
                        )
                      }
                    />{' '}
                    {g.title}
                  </label>
                ))}
                <p className="small">
                  Gadgets show the public telemetry feed in the current theme. They are hidden on
                  small screens; Task Manager has the full figures.
                </p>
              </fieldset>
            ),
          },
          {
            label: 'Startup',
            body: (
              <fieldset className="xp-group">
                <legend>Boot mode</legend>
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
                <p className="small">
                  The boot menu always lets you choose; this only highlights a mode.
                </p>
                <button type="button" className="xp-button" onClick={prefs.restart}>
                  Restart
                </button>
              </fieldset>
            ),
          },
          {
            label: 'Sound',
            body: (
              <fieldset className="xp-group">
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
                <p className="small">
                  Off until you turn it on. Sound only starts after you click or press a key.
                </p>
              </fieldset>
            ),
          },
        ]}
      />
      <p className="small muted">
        Preferences are saved in this browser only. Animations follow your system's reduced motion
        setting.
      </p>
    </div>
  );
}
