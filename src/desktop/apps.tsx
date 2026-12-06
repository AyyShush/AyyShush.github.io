import type { ReactNode } from 'react';
import { findRoute, NOT_FOUND } from '../app/routes';
import { ControlPanel } from './ControlPanel';
import type { WinSpec } from './windows';
import { Youtoob } from './Youtoob';

/**
 * Window ids are Web edition paths ("/projects/observatory/"), so the route table is the only
 * place content is mapped. Desktop-only apps use plain ids.
 */
const DESKTOP_ONLY: Record<string, { title: string; icon: string; render: () => ReactNode }> = {
  youtoob: { title: 'Youtoob', icon: '/icons/video.svg', render: () => <Youtoob /> },
  control: { title: 'Control Panel', icon: '/icons/control.svg', render: () => <ControlPanel /> },
};

/** Launchers shown on the desktop and in the Start menu, in order, with their classic names. */
const LAUNCHERS: [id: string, label?: string][] = [
  ['/about/', 'About Me'],
  ['/projects/'],
  ['/blog/'],
  ['/infrastructure/', 'My Computer'],
  ['/contact/', 'Messenger'],
  ['youtoob'],
  ['control'],
];

/** Plain links shown as desktop shortcuts, as on the original desktop. */
export const SHORTCUTS = [
  { title: 'Itch.io', icon: '/icons/gamepad.svg', href: 'https://ayyshush.itch.io/' },
  { title: 'Instable.exe', icon: '/icons/instable.png', href: 'https://ayyshush.itch.io/instable' },
  { title: 'Escape.exe', icon: '/icons/escape.png', href: 'https://ayyshush.itch.io/escape' },
];

/** Returns a window id for a path, or null if the desktop has no window for it. */
export function windowIdForPath(path: string): string | null {
  const route = findRoute(path);
  // The home page has no window: it is the Web edition itself.
  return route === NOT_FOUND || route.path === '/' ? null : route.path;
}

export function resolveWindow(id: string): (WinSpec & { render: () => ReactNode }) | null {
  const app = DESKTOP_ONLY[id];
  if (app) return { id, ...app };
  const routeId = windowIdForPath(id);
  if (!routeId) return null;
  const r = findRoute(routeId);
  return { id: routeId, title: r.title, icon: r.icon ?? '/icons/file.svg', render: r.render };
}

export const APPS: WinSpec[] = LAUNCHERS.map(([id, label]) => {
  const app = resolveWindow(id) as WinSpec;
  return { id: app.id, icon: app.icon, title: label ?? app.title };
});
