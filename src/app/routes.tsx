import type { ReactNode } from 'react';
import { articleHref, articles, profile, projectHref, projects } from '../content';
import { AboutView } from '../views/AboutView';
import { ArticleView, BlogListView } from '../views/BlogViews';
import { ContactView } from '../views/ContactView';
import { InfraView } from '../views/InfraView';
import { ProjectListView, ProjectView } from '../views/ProjectViews';
import { VideosView } from '../views/VideosView';

export interface PageRoute {
  path: string;
  title: string;
  description: string;
  /** Shown in Web edition navigation, and as the Desktop window icon. */
  nav?: string;
  icon?: string;
  /** Page content. The Desktop edition renders the same thing inside a window. */
  render: () => ReactNode;
  noindex?: boolean;
}

const FILE = '/icons/file.svg';

/** The single table of public pages. Prerendering, navigation and desktop deep links all read it. */
export const routes: PageRoute[] = [
  {
    path: '/',
    title: `${profile.name}: software engineer`,
    description: `${profile.name}, ${profile.role.toLowerCase()}. ${profile.headline}`,
    nav: 'Home',
    // The home page is the Web edition's narrative (App renders HomePage); the desktop has no
    // window for it, so its bundle never includes it.
    render: () => null,
  },
  {
    path: '/about/',
    title: 'About me',
    description: `Experience, strengths and background of ${profile.name}.`,
    nav: 'About',
    icon: FILE,
    render: () => <AboutView />,
  },
  {
    path: '/projects/',
    title: 'Projects',
    description: 'Case studies and a catalogue of systems, bots, web projects and games.',
    nav: 'Projects',
    icon: '/icons/folder.svg',
    render: () => <ProjectListView />,
  },
  ...projects.map((p) => ({
    path: projectHref(p.slug),
    title: p.title,
    description: p.pitch,
    icon: p.icon ?? FILE,
    render: () => <ProjectView project={p} />,
  })),
  {
    path: '/blog/',
    title: 'DevBlog',
    description: 'Development logs, deep dives and case studies.',
    nav: 'DevBlog',
    icon: FILE,
    render: () => <BlogListView />,
  },
  ...articles.map((a) => ({
    path: articleHref(a.slug),
    title: a.title,
    description: a.description,
    icon: FILE,
    render: () => <ArticleView article={a} />,
  })),
  {
    path: '/videos/',
    title: 'Videos',
    description: 'Gameplay, prototypes and experiments from my YouTube channel.',
    nav: 'Videos',
    icon: '/icons/ie.png',
    render: () => <VideosView />,
  },
  {
    path: '/infrastructure/',
    title: 'Infrastructure',
    description:
      'How my homelab and monitoring fit together, and the public status of my services.',
    nav: 'Infrastructure',
    icon: '/icons/computer.svg',
    render: () => <InfraView />,
  },
  {
    path: '/contact/',
    title: 'Work with me',
    description: 'Independent development, troubleshooting and consulting.',
    nav: 'Work with me',
    icon: '/icons/messenger.svg',
    render: () => <ContactView />,
  },
];

export const NOT_FOUND: PageRoute = {
  path: '/404.html',
  title: 'Page not found',
  description: 'This page does not exist.',
  noindex: true,
  render: () => (
    <div className="prose">
      <p>That page could not be found. It may have moved when this site was rebuilt.</p>
      <p>
        <a href="/">Go to the home page</a>
      </p>
    </div>
  ),
};

const byPath = new Map(routes.map((r) => [r.path, r]));

export function findRoute(path: string): PageRoute {
  return byPath.get(path.endsWith('/') ? path : `${path}/`) ?? NOT_FOUND;
}
