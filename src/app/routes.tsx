import type { ReactNode } from 'react';
import { articles, profile, projects } from '../content';
import { AboutView } from '../views/AboutView';
import { ArticleView, BlogListView } from '../views/BlogViews';
import { ContactView } from '../views/ContactView';
import { InfraView } from '../views/InfraView';
import { ProjectListView, ProjectView } from '../views/ProjectViews';
import { HomePage } from '../web/HomePage';

export interface PageRoute {
  path: string;
  title: string;
  description: string;
  /** Body content for the Web edition; also reused inside Desktop windows. */
  render: () => ReactNode;
  edition?: 'web' | 'desktop';
}

export const DESKTOP_PATH = '/desktop/';

export function getRoutes(): PageRoute[] {
  return [
    {
      path: '/',
      title: `${profile.name}: software engineer`,
      description: `${profile.name}, ${profile.role.toLowerCase()}. ${profile.headline}`,
      render: () => <HomePage />,
    },
    {
      path: '/about/',
      title: 'About me',
      description: `Experience, strengths and background of ${profile.name}.`,
      render: () => <AboutView />,
    },
    {
      path: '/projects/',
      title: 'Projects',
      description: 'Case studies and a catalogue of systems, bots, web projects and games.',
      render: () => <ProjectListView />,
    },
    ...projects.map((p) => ({
      path: `/projects/${p.slug}/`,
      title: p.title,
      description: p.pitch,
      render: () => <ProjectView project={p} />,
    })),
    {
      path: '/blog/',
      title: 'DevBlog',
      description: 'Development logs, deep dives and case studies.',
      render: () => <BlogListView />,
    },
    ...articles.map((a) => ({
      path: `/blog/${a.slug}/`,
      title: a.title,
      description: a.description,
      render: () => <ArticleView article={a} />,
    })),
    {
      path: '/infrastructure/',
      title: 'Infrastructure',
      description:
        'How my homelab and monitoring fit together, and the public status of my services.',
      render: () => <InfraView />,
    },
    {
      path: '/contact/',
      title: 'Work with me',
      description: 'Independent development, troubleshooting and consulting.',
      render: () => <ContactView />,
    },
    {
      path: DESKTOP_PATH,
      title: 'Desktop',
      description: 'The interactive Nostalgia OS desktop edition of my portfolio.',
      render: () => null,
      edition: 'desktop',
    },
  ];
}

export const NOT_FOUND: PageRoute = {
  path: '/404.html',
  title: 'Page not found',
  description: 'This page does not exist.',
  render: () => (
    <div className="prose">
      <p>That page could not be found. It may have moved when this site was rebuilt.</p>
      <p>
        <a href="/">Go to the home page</a>
      </p>
    </div>
  ),
};

export function findRoute(path: string): PageRoute {
  const normal = path.endsWith('/') || path.endsWith('.html') ? path : `${path}/`;
  return getRoutes().find((r) => r.path === normal) ?? NOT_FOUND;
}
