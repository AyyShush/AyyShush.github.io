import { createContext, useContext } from 'react';
import type { BootStyle } from '../boot/machine';
import type { Sound } from '../boot/sound';
import type { GadgetId } from './Gadgets';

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

export { BOOT_STYLES, type BootStyle } from '../boot/machine';

export interface Prefs {
  theme: ThemeId;
  boot: BootStyle;
  sound: Sound;
  setTheme: (t: ThemeId) => void;
  setBoot: (b: BootStyle) => void;
  /** Desktop gadgets switched on, in display order. */
  gadgets: GadgetId[];
  setGadgets: (ids: GadgetId[]) => void;
  /** Return to the shared BIOS boot menu with a fresh, empty desktop. */
  restart: () => void;
  open: (id: string) => void;
  close: (id: string) => void;
}

export const PrefsContext = createContext<Prefs | null>(null);

export function usePrefs(): Prefs {
  const p = useContext(PrefsContext);
  if (!p) throw new Error('usePrefs outside Desktop');
  return p;
}
