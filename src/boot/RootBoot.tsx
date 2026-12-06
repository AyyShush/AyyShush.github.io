import { useEffect, useMemo, useState } from 'react';
import { load, save } from '../lib/storage';
import { BootScreen } from './BootScreen';
import { writeHandoff } from './handoff';
import { BOOT_STYLES, type BootStyle } from './machine';
import { Sound } from './sound';

export const BOOT_PREF = 'nos.boot';

/**
 * The BIOS at the top of the root page. Server-rendered as the menu (its options are real links
 * to /desktop/?boot=..., so it works without JavaScript) and hydrated by a small script. An
 * explicit choice takes over the screen; when the run finishes or is skipped, a one-shot token
 * tells /desktop/ to open straight to the desktop. Scrolling never starts a boot.
 */
export function RootBoot() {
  const sound = useMemo(() => new Sound(), []);
  const [preferred, setPreferred] = useState<BootStyle | null>(null);
  useEffect(() => setPreferred(load(BOOT_PREF, BOOT_STYLES, '' as BootStyle) || null), []);
  useEffect(() => () => sound.stop(), [sound]);

  return (
    <BootScreen
      variant="inline"
      sound={sound}
      preferred={preferred}
      onPick={(mode) => {
        save(BOOT_PREF, mode);
        setPreferred(mode);
      }}
      onDone={(skipped) => {
        sound.stop();
        writeHandoff(skipped ? 'skip' : 'done');
        window.location.assign('/desktop/');
      }}
      onTakeover={(on) => {
        document.documentElement.classList.toggle('bios-lock', on);
        for (const el of document.querySelectorAll('.web')) el.toggleAttribute('inert', on);
      }}
    />
  );
}
