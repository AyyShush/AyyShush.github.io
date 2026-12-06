import type { ReactNode } from 'react';
import { OsMark } from '../components/OsMark';
import { StatusGadget } from '../components/StatusGadget';
import { profile } from '../content';

export const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about/', label: 'About' },
  { href: '/projects/', label: 'Projects' },
  { href: '/blog/', label: 'DevBlog' },
  { href: '/infrastructure/', label: 'Infrastructure' },
  { href: '/contact/', label: 'Work with me' },
];

const isCurrent = (href: string, path: string) =>
  href === '/' ? path === '/' : path.startsWith(href);

interface Props {
  path: string;
  title: string;
  children: ReactNode;
}

export function WebLayout({ path, title, children }: Props) {
  return (
    <div className="web">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="web-header window">
        <div className="title-bar">
          <a href="/" className="brand">
            <OsMark />
            Nostalgia OS <span className="muted">· {profile.name}</span>
          </a>
          <a className="button button-primary" href="/desktop/">
            Launch Desktop
          </a>
        </div>
        <nav aria-label="Main" className="menu-bar">
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} aria-current={isCurrent(n.href, path) ? 'page' : undefined}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <div className="web-columns">
        <main id="main" className="web-main" tabIndex={-1}>
          {path !== '/' && <h1 className="page-title">{title}</h1>}
          {children}
        </main>
        <aside className="web-sidebar" aria-label="System">
          <section className="panel">
            <h2 className="title-bar">System status</h2>
            <div className="panel-body">
              <StatusGadget />
            </div>
          </section>
          <section className="panel">
            <h2 className="title-bar">Elsewhere</h2>
            <div className="panel-body">
              <ul className="link-list">
                {profile.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} rel="noopener noreferrer">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </aside>
      </div>
      <footer className="web-footer taskbar-like">
        <p>
          © {profile.name}. Written and built by me. No trackers, no cookies.{' '}
          <a href="/desktop/">Switch to the Desktop edition</a>
        </p>
      </footer>
    </div>
  );
}
