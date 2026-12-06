import { useState } from 'react';
import { THEMES, type ThemeId, usePrefs } from '../prefs';

/** The original Themes window: monitor preview, a list to pick from, and Apply. */
export function Themes() {
  const { theme, setTheme } = usePrefs();
  const [picked, setPicked] = useState<ThemeId>(theme);
  const preview = THEMES.find((t) => t.id === picked) ?? THEMES[5];
  return (
    <form
      className="content themes"
      onSubmit={(e) => {
        e.preventDefault();
        setTheme(picked);
      }}
    >
      <div className="monitor" aria-hidden="true">
        <div
          className="monitor-screen"
          style={{ backgroundImage: `url(/wallpapers/${preview.wallpaper}-thumb.jpg)` }}
        />
        <div className="monitor-stand" />
      </div>
      <fieldset className="theme-list">
        <legend>Select a desktop theme:</legend>
        {THEMES.map((t) => (
          <label key={t.id} className={`theme-option${picked === t.id ? ' picked' : ''}`}>
            <input
              type="radio"
              name="theme"
              className="visually-hidden"
              checked={picked === t.id}
              onChange={() => setPicked(t.id)}
            />
            {t.label}
          </label>
        ))}
      </fieldset>
      <button type="submit" id="applyTheme" className="xp-button">
        Apply
      </button>
    </form>
  );
}
