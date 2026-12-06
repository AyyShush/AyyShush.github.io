import type { ReactNode } from 'react';
import { findRoute, NOT_FOUND } from '../app/routes';
import { FileExplorer } from './apps/FileExplorer';
import { InternetExplorer } from './apps/InternetExplorer';
import { MessageBox } from './apps/MessageBox';
import { Messenger } from './apps/Messenger';
import { Notepad } from './apps/Notepad';
import { Themes } from './apps/Themes';
import { ControlPanel } from './ControlPanel';
import type { WinSpec } from './windows';

export interface AppDef {
  title: string;
  icon: string;
  render: () => ReactNode;
  /** Preferred size; clamped to the viewport. Defaults to 720 by 520. */
  size?: (vw: number, vh: number) => { w: number; h: number };
}

/**
 * Desktop-only apps from the original Nostalgia OS. Everything else is a Web edition route,
 * so the route table stays the only place page content is mapped.
 */
const APPS: Record<string, AppDef> = {
  messenger: {
    title: 'MSN Messenger Service',
    icon: '/icons/msn.png',
    render: () => <Messenger />,
    size: () => ({ w: 760, h: 600 }),
  },
  ie: {
    title: 'Internet Explorer',
    icon: '/icons/ie.png',
    render: () => <InternetExplorer />,
    size: (vw, vh) => ({ w: Math.max(760, vw * 0.55), h: vh * 0.8 }),
  },
  explorer: {
    title: 'File Explorer',
    icon: '/icons/xp-folder.png',
    render: () => <FileExplorer />,
    size: (vw, vh) => ({ w: Math.max(640, vw * 0.45), h: Math.max(480, vh * 0.65) }),
  },
  cv: {
    title: 'AayushCV.txt',
    icon: '/icons/txt.png',
    render: () => <Notepad />,
    size: (vw, vh) => ({ w: vw * 0.5, h: vh * 0.7 }),
  },
  themes: {
    title: 'Themes',
    icon: '/icons/control.svg',
    render: () => <Themes />,
    size: () => ({ w: 300, h: 400 }),
  },
  control: { title: 'Control Panel', icon: '/icons/control.svg', render: () => <ControlPanel /> },
  about: {
    title: 'About',
    icon: '/icons/start-logo.png',
    render: () => <MessageBox id="about" text="This is a retro-themed portfolio website." />,
    size: () => ({ w: 340, h: 180 }),
  },
  format: {
    title: 'Format C:\\>',
    icon: '/icons/start-logo.png',
    render: () => <MessageBox id="format" text="Formatting C:\ drive... Just kidding!" />,
    size: () => ({ w: 340, h: 180 }),
  },
};

/** Old ids kept working for bookmarked deep links. */
const ALIASES: Record<string, string> = { youtoob: 'ie' };

export type Launch =
  | { kind: 'window'; id: string }
  | { kind: 'link'; href: string; newTab: boolean };

export interface Launcher {
  label: string;
  icon: string;
  launch: Launch;
}

const win = (id: string) => ({ kind: 'window', id }) as const;
const ext = (href: string) => ({ kind: 'link', href, newTab: true }) as const;

/** The original desktop, in its original order, followed by the newer portfolio windows. */
export const ORIGINAL_ICONS: Launcher[] = [
  { label: 'Contact Me!', icon: '/icons/msn.png', launch: win('messenger') },
  { label: 'Portfolio Videos', icon: '/icons/ie.png', launch: win('ie') },
  { label: 'Itch.io', icon: '/icons/itch.png', launch: ext('https://ayyshush.itch.io/') },
  { label: 'AayushCV.txt', icon: '/icons/txt.png', launch: win('cv') },
  {
    label: 'Instable.exe',
    icon: '/icons/instable.png',
    launch: ext('https://ayyshush.itch.io/instable'),
  },
  {
    label: 'Escape.exe',
    icon: '/icons/escape.png',
    launch: ext('https://ayyshush.itch.io/escape'),
  },
  { label: 'OldPortfolio.exe', icon: '/icons/mariojump.png', launch: ext('/oldportfolio/') },
  { label: 'Browser Games', icon: '/icons/xp-folder.png', launch: win('explorer') },
];

export const EXTRA_ICONS: Launcher[] = [
  { label: 'About Me', icon: '/icons/file.svg', launch: win('/about/') },
  { label: 'Projects', icon: '/icons/folder.svg', launch: win('/projects/') },
  { label: 'DevBlog', icon: '/icons/file.svg', launch: win('/blog/') },
  { label: 'My Computer', icon: '/icons/computer.svg', launch: win('/infrastructure/') },
  { label: 'Control Panel', icon: '/icons/control.svg', launch: win('control') },
  {
    label: 'Web edition',
    icon: '/favicon.svg',
    launch: { kind: 'link', href: '/', newTab: false },
  },
];

const byLabel = (label: string) => ORIGINAL_ICONS.find((l) => l.label === label) as Launcher;

/** The original Start menu: its own order, and "Contact Me" without the exclamation mark. */
export const START_ITEMS: Launcher[] = [
  byLabel('AayushCV.txt'),
  { ...byLabel('Contact Me!'), label: 'Contact Me' },
  ...[
    'Portfolio Videos',
    'Itch.io',
    'Instable.exe',
    'Escape.exe',
    'OldPortfolio.exe',
    'Browser Games',
  ].map(byLabel),
];

/** Returns a window id for a path, or null if the desktop has no window for it. */
export function windowIdForPath(path: string): string | null {
  if (APPS[path] || ALIASES[path]) return ALIASES[path] ?? path;
  const route = findRoute(path);
  // The home page has no window: it is the Web edition itself.
  return route === NOT_FOUND || route.path === '/' ? null : route.path;
}

export function resolveWindow(id: string): (WinSpec & AppDef) | null {
  const appId = ALIASES[id] ?? id;
  const app = APPS[appId];
  if (app) return { id: appId, ...app };
  const routeId = windowIdForPath(id);
  if (!routeId) return null;
  const r = findRoute(routeId);
  return { id: routeId, title: r.title, icon: r.icon ?? '/icons/file.svg', render: r.render };
}
