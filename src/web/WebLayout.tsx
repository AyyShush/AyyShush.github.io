import type { ReactNode } from 'react';
import { type PageRoute, routes } from '../app/routes';
import { AppLink } from '../components/AppLink';
import { OsMark } from '../components/OsMark';
import { Panel } from '../components/Panel';
import { StatusGadget } from '../components/StatusGadget';
import { articles, profile } from '../content';
import { BootIntro } from './BootIntro';

const NAV = routes.filter((r) => r.nav);
// rss.xml is only written when something is published.
const hasFeed = articles.some((a) => a.published && !a.draft);

const isCurrent = (href: string, path: string) =>
  href === '/' ? path === '/' : path.startsWith(href);

export function WebLayout({ route, children }: { route: PageRoute; children: ReactNode }) {
  return (
    <div className={`web${route.path === '/' ? ' web-home' : ''}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {route.path === '/' && <BootIntro />}
      <header className="web-header window">
        <div className="title-bar">
          <a href="/" className="brand">
            <OsMark />
            Nostalgia OS <span className="muted">· {profile.name}</span>
          </a>
          <a className="button button-primary" href="/desktop/?boot=1">
            Launch Desktop
          </a>
        </div>
        <nav aria-label="Main" className="menu-bar">
          <ul>
            {NAV.map((n) => (
              <li key={n.path}>
                <a href={n.path} aria-current={isCurrent(n.path, route.path) ? 'page' : undefined}>
                  {n.nav}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <div className="web-columns">
        <main id="main" className="web-main" tabIndex={-1}>
          {route.path !== '/' && <h1 className="page-title">{route.title}</h1>}
          {children}
        </main>
        <aside className="web-sidebar" aria-label="System">
          <Panel title="System status" id="status">
            <StatusGadget />
          </Panel>
          <Panel title="Elsewhere" id="elsewhere">
            <ul className="link-list">
              {profile.links.map((l) => (
                <li key={l.href}>
                  <AppLink href={l.href}>{l.label}</AppLink>
                </li>
              ))}
            </ul>
          </Panel>
        </aside>
      </div>
      <footer className="web-footer taskbar-like">
        <p>
          © {profile.name}. Written and built by me. No trackers, no cookies.{' '}
          {hasFeed && (
            <>
              <a href="/rss.xml">RSS</a> ·{' '}
            </>
          )}
          <a href="/desktop/">Switch to the Desktop edition</a>
        </p>
      </footer>
    </div>
  );
}
