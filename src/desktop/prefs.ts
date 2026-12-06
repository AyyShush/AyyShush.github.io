import { createContext, useContext } from 'react';

export const THEMES = [
  { id: 'default', label: 'Moon Flower (default)' },
  { id: 'poolside', label: 'Poolside' },
  { id: 'pacific', label: 'Pacific Breeze' },
  { id: 'martini', label: 'Martini Picnic' },
  { id: 'poolsuite', label: 'Poolsuite' },
] as const;
export type ThemeId = (typeof THEMES)[number]['id'];
export const THEME_IDS = THEMES.map((t) => t.id);

export const BOOT_STYLES = ['classic', 'quick', 'off'] as const;
export type BootStyle = (typeof BOOT_STYLES)[number];

export interface Prefs {
  theme: ThemeId;
  boot: BootStyle;
  setTheme: (t: ThemeId) => void;
  setBoot: (b: BootStyle) => void;
  replayBoot: () => void;
}

export const PrefsContext = createContext<Prefs | null>(null);

export function usePrefs(): Prefs {
  const p = useContext(PrefsContext);
  if (!p) throw new Error('usePrefs outside Desktop');
  return p;
}
