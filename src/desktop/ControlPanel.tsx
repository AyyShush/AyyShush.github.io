import { BOOT_STYLES, type BootStyle, THEMES, type ThemeId, usePrefs } from './prefs';

const BOOT_LABELS: Record<BootStyle, string> = {
  classic: 'Classic (BIOS typewriter)',
  quick: 'Quick splash',
  off: 'Off: go straight to the desktop',
};

export function ControlPanel() {
  const prefs = usePrefs();
  return (
    <div className="prose control-panel">
      <fieldset>
        <legend>Display: wallpaper and colours</legend>
        {THEMES.map((t) => (
          <label key={t.id}>
            <input
              type="radio"
              name="theme"
              value={t.id}
              checked={prefs.theme === t.id}
              onChange={() => prefs.setTheme(t.id as ThemeId)}
            />{' '}
            {t.label}
          </label>
        ))}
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
        <button
          type="button"
          className="button"
          onClick={prefs.replayBoot}
          disabled={prefs.boot === 'off'}
        >
          Replay startup
        </button>
      </fieldset>
      <fieldset>
        <legend>Sound and motion</legend>
        <p className="small">
          This version plays no sounds. Animations follow your system's reduced motion setting.
        </p>
      </fieldset>
      <p className="small muted">Preferences are saved in this browser only.</p>
    </div>
  );
}
