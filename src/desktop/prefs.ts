import { createContext, useContext } from 'react';
import type { Sound } from './sound';

/** The seven themes of the original Themes window, in its order. Ids are the original CSS classes. */
export const THEMES = [
  { id: 'martini', label: 'Bliss', wallpaper: 'bliss' },
  { id: 'poolside', label: 'Radiance', wallpaper: 'radiance' },
  { id: 'poolsuite', label: 'Crescent', wallpaper: 'crescent' },
  { id: 'pacific', label: 'Follow', wallpaper: 'follow' },
  { id: 'tripoli', label: 'Tulips', wallpaper: 'tulips' },
  { id: 'default', label: 'Moon Flower', wallpaper: 'moonflower' },
  { id: 'palermo', label: 'Bliss Retro', wallpaper: 'bliss-retro' },
] as const;
export type ThemeId = (typeof THEMES)[number]['id'];
export const THEME_IDS = THEMES.map((t) => t.id);

/** Classic is the original BIOS sequence; quick prints it at once. Both reach the same desktop. */
export const BOOT_STYLES = ['classic', 'quick'] as const;
export type BootStyle = (typeof BOOT_STYLES)[number];

export interface Prefs {
  theme: ThemeId;
  boot: BootStyle;
  sound: Sound;
  setTheme: (t: ThemeId) => void;
  setBoot: (b: BootStyle) => void;
  replayBoot: () => void;
  open: (id: string) => void;
  close: (id: string) => void;
}

export const PrefsContext = createContext<Prefs | null>(null);

export function usePrefs(): Prefs {
  const p = useContext(PrefsContext);
  if (!p) throw new Error('usePrefs outside Desktop');
  return p;
}
