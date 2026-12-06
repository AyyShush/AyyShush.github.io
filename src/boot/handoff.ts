/**
 * One-shot hand-off from a boot finished on the root page to /desktop/, so the desktop opens
 * without showing the menu a second time. It is consumed on read and expires quickly, so a
 * refresh or a later plain visit offers the boot menu again (no permanent "seen" flag).
 */
const KEY = 'nos.handoff';
const MAX_AGE_MS = 30_000;
export type Handoff = 'done' | 'skip';

const session = (): Storage | null => {
  try {
    return sessionStorage;
  } catch {
    return null;
  }
};

export function writeHandoff(how: Handoff, now = Date.now()) {
  try {
    session()?.setItem(KEY, `${how}:${now}`);
  } catch {
    // Storage blocked: the desktop just offers the menu again.
  }
}

export function consumeHandoff(now = Date.now()): Handoff | null {
  try {
    const s = session();
    const v = s?.getItem(KEY);
    s?.removeItem(KEY);
    const [how, at] = (v ?? '').split(':');
    if (
      (how === 'done' || how === 'skip') &&
      now - Number(at) >= 0 &&
      now - Number(at) < MAX_AGE_MS
    )
      return how;
  } catch {
    // ignore
  }
  return null;
}

export type DesktopEntry =
  | { kind: 'menu' }
  | { kind: 'run'; mode: 'classic' | 'quick' }
  | { kind: 'desktop'; handoff: Handoff | null };

/**
 * How a /desktop/ visit starts. A valid app deep link opens its window with no boot; a fresh
 * hand-off token or an explicit ?boot=skip goes straight to the desktop; ?boot=classic|quick (the
 * no-JavaScript links of the root BIOS) starts that mode; anything else shows the menu.
 */
export function desktopEntry(
  search: string,
  hasDeepLink: boolean,
  handoff: Handoff | null,
): DesktopEntry {
  if (handoff) return { kind: 'desktop', handoff };
  const boot = new URLSearchParams(search).get('boot');
  if (boot === 'classic' || boot === 'quick') return { kind: 'run', mode: boot };
  if (hasDeepLink || boot === 'skip') return { kind: 'desktop', handoff: null };
  return { kind: 'menu' };
}
