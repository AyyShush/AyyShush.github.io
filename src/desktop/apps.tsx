import { lazy, type ReactNode } from 'react';
import { findRoute, NOT_FOUND } from '../app/routes';
import { profile, projectBySlug, videos } from '../content';
import { FileExplorer } from './apps/FileExplorer';
import { MessageBox } from './apps/MessageBox';
import { cvText, Notepad } from './apps/Notepad';
import { Themes } from './apps/Themes';
import { type Page, pageForPath } from './browser';
import { ControlPanel } from './ControlPanel';
import { readmeText } from './fs';
import type { WinSpec } from './windows';

export interface AppDef {
  title: string;
  icon: string;
  render: () => ReactNode;
  /** Preferred size; clamped to the viewport. Defaults to 720 by 520. */
  size?: (vw: number, vh: number) => { w: number; h: number };
}

// Larger apps load on first open, so the desktop itself starts fast (see scripts/size-budget.mjs).
const InternetExplorer = lazy(() =>
  import('./apps/InternetExplorer').then((m) => ({ default: m.InternetExplorer })),
);
const Messenger = lazy(() => import('./apps/Messenger').then((m) => ({ default: m.Messenger })));
const SystemProperties = lazy(() =>
  import('./apps/SystemApps').then((m) => ({ default: m.SystemProperties })),
);
const TaskManager = lazy(() =>
  import('./apps/TaskManager').then((m) => ({ default: m.TaskManager })),
);
const MyComputer = lazy(() => import('./apps/SystemApps').then((m) => ({ default: m.MyComputer })));

const explorerSize = (vw: number, vh: number) => ({
  w: Math.max(640, vw * 0.45),
  h: Math.max(480, vh * 0.65),
});

/**
 * Every desktop window is a native app. Site routes map to apps explicitly (routeTarget below);
 * no Web edition page is ever dropped into a generic window.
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
    title: 'BrowserGames',
    icon: '/icons/xp-folder.png',
    render: () => <FileExplorer start="BrowserGames" />,
    size: explorerSize,
  },
  '/projects/': {
    title: 'Projects',
    icon: '/icons/xp-folder.png',
    render: () => <FileExplorer start="Projects" />,
    size: explorerSize,
  },
  docs: {
    title: 'My Documents',
    icon: '/icons/xp-folder.png',
    render: () => <FileExplorer start="MyDocuments" />,
    size: explorerSize,
  },
  '/about/': {
    title: 'System Properties: About Me',
    icon: '/icons/computer.svg',
    render: () => <SystemProperties />,
    size: () => ({ w: 520, h: 560 }),
  },
  '/infrastructure/': {
    title: 'My Computer',
    icon: '/icons/computer.svg',
    render: () => <MyComputer />,
    size: (vw, vh) => ({ w: Math.max(640, vw * 0.5), h: Math.max(480, vh * 0.7) }),
  },
  taskmgr: {
    title: 'Task Manager',
    icon: '/icons/computer.svg',
    render: () => <TaskManager />,
    size: () => ({ w: 460, h: 440 }),
  },
  cv: {
    title: 'AayushCV.txt - Notepad',
    icon: '/icons/txt.png',
    render: () => <Notepad name="AayushCV.txt" text={cvText()} download={profile.cvHref} />,
    size: (vw, vh) => ({ w: vw * 0.5, h: vh * 0.7 }),
  },
  themes: {
    title: 'Themes',
    icon: '/icons/control.svg',
    render: () => <Themes />,
    size: () => ({ w: 300, h: 400 }),
  },
  control: {
    title: 'Control Panel',
    icon: '/icons/control.svg',
    render: () => <ControlPanel />,
    size: () => ({ w: 500, h: 420 }),
  },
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
const ALIASES: Record<string, string> = {};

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
  { label: 'Portfolio Videos', icon: '/icons/ie.png', launch: win('youtoob') },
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

export interface Target {
  /** The window that shows it. */
  window: string;
  /** For Internet Explorer: the page to show. */
  page?: Page;
}

/**
 * What opening an id or a site path does: a window, and for the browser a page. Returns null
 * for anything the desktop has no app for (the home page is the Web edition itself).
 */
export function routeTarget(href: string): Target | null {
  // Links written for the Web edition (/desktop/#youtoob) open in place on the desktop.
  const id = href.replace(/^\/desktop\/#/, '');
  // The Videos page is Youtoob on the desktop.
  if (id === 'youtoob' || id === '/videos/') return { window: 'ie', page: { kind: 'home' } };
  const video = /^video:(.+)$/.exec(id);
  if (video)
    return videos.some((v) => v.id === video[1])
      ? { window: 'ie', page: { kind: 'video', id: video[1] } }
      : null;
  const appId = ALIASES[id] ?? id;
  if (APPS[appId]) return { window: appId };
  const readme = /^readme:(.+)$/.exec(id);
  if (readme) return projectBySlug(readme[1]) ? { window: id } : null;
  const route = findRoute(id);
  if (route === NOT_FOUND || route.path === '/') return null;
  if (APPS[route.path]) return { window: route.path };
  const page = pageForPath(route.path);
  return page ? { window: 'ie', page } : null;
}

/** Returns a window id for a path, or null if the desktop has no window for it. */
export function windowIdForPath(path: string): string | null {
  return routeTarget(path)?.window ?? null;
}

export function resolveWindow(id: string): (WinSpec & AppDef) | null {
  const app = APPS[id];
  if (app) return { id, ...app };
  const readme = /^readme:(.+)$/.exec(id);
  const p = readme && projectBySlug(readme[1]);
  if (!p) return null;
  return {
    id,
    title: 'README.txt - Notepad',
    icon: '/icons/txt.png',
    render: () => <Notepad name={`${p.title} README.txt`} text={readmeText(p)} />,
    size: () => ({ w: 560, h: 460 }),
  };
}
