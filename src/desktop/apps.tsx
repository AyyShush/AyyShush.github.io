import type { ReactNode } from 'react';
import { articleBySlug, projectBySlug } from '../content';
import { AboutView } from '../views/AboutView';
import { ArticleView, BlogListView } from '../views/BlogViews';
import { ContactView } from '../views/ContactView';
import { InfraView } from '../views/InfraView';
import { ProjectListView, ProjectView } from '../views/ProjectViews';
import { ControlPanel } from './ControlPanel';
import type { WinSpec } from './windows';
import { Youtoob } from './Youtoob';

export interface AppDef {
  id: string;
  title: string;
  icon: string;
  /** The Web edition page with the same content, used for deep links. */
  href?: string;
  render: () => ReactNode;
}

export const APPS: AppDef[] = [
  {
    id: 'about',
    title: 'About Me',
    icon: '/icons/file.png',
    href: '/about/',
    render: () => <AboutView />,
  },
  {
    id: 'projects',
    title: 'Projects',
    icon: '/icons/folder.png',
    href: '/projects/',
    render: () => <ProjectListView />,
  },
  {
    id: 'blog',
    title: 'DevBlog',
    icon: '/icons/file.png',
    href: '/blog/',
    render: () => <BlogListView />,
  },
  {
    id: 'computer',
    title: 'My Computer',
    icon: '/icons/browser.png',
    href: '/infrastructure/',
    render: () => <InfraView />,
  },
  {
    id: 'messenger',
    title: 'Messenger',
    icon: '/icons/messenger.png',
    href: '/contact/',
    render: () => <ContactView />,
  },
  { id: 'youtoob', title: 'Youtoob', icon: '/icons/browser.png', render: () => <Youtoob /> },
  {
    id: 'control',
    title: 'Control Panel',
    icon: '/icons/folder.png',
    render: () => <ControlPanel />,
  },
];

/** Plain links shown as desktop shortcuts, as on the original desktop. */
export const SHORTCUTS = [
  { title: 'Itch.io', icon: '/icons/itch.png', href: 'https://ayyshush.itch.io/' },
  { title: 'Instable.exe', icon: '/icons/instable.png', href: 'https://ayyshush.itch.io/instable' },
  { title: 'Escape.exe', icon: '/icons/escape.png', href: 'https://ayyshush.itch.io/escape' },
];

export interface OpenTarget {
  spec: WinSpec;
  render: () => ReactNode;
  href?: string;
}

/** Resolves a window id (e.g. "about", "project:observatory") to what it shows. */
export function resolveWindow(id: string): OpenTarget | null {
  const [kind, arg] = id.split(':');
  const app = APPS.find((a) => a.id === kind);
  if (app && !arg)
    return { spec: { id, title: app.title, icon: app.icon }, render: app.render, href: app.href };
  if (kind === 'project' && arg) {
    const p = projectBySlug(arg);
    if (!p) return null;
    return {
      spec: { id, title: p.title, icon: p.icon ?? '/icons/file.png' },
      render: () => <ProjectView project={p} />,
      href: `/projects/${p.slug}/`,
    };
  }
  if (kind === 'article' && arg) {
    const a = articleBySlug(arg);
    if (!a) return null;
    return {
      spec: { id, title: `${a.title}.txt`, icon: '/icons/file.png' },
      render: () => <ArticleView article={a} />,
      href: `/blog/${a.slug}/`,
    };
  }
  return null;
}

/** Maps a Web edition path to the desktop window showing the same content. */
export function windowIdForPath(path: string): string | null {
  const app = APPS.find((a) => a.href === path);
  if (app) return app.id;
  const m = /^\/(projects|blog)\/([a-z0-9-]+)\/$/.exec(path);
  if (!m) return null;
  const id = `${m[1] === 'projects' ? 'project' : 'article'}:${m[2]}`;
  return resolveWindow(id) ? id : null;
}
