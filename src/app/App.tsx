import { WebLayout } from '../web/WebLayout';
import type { PageRoute } from './routes';

export function App({ route, path }: { route: PageRoute; path: string }) {
  if (route.edition === 'desktop') return <DesktopFallback />;
  return (
    <WebLayout path={path} title={route.title}>
      {route.render()}
    </WebLayout>
  );
}

/** Static HTML for /desktop/ before the desktop script loads, and for visitors without JavaScript. */
export function DesktopFallback() {
  return (
    <div className="desktop-fallback">
      <p>Starting Nostalgia OS…</p>
      <noscript>
        <p>
          The Desktop edition needs JavaScript. <a href="/">Use the Web edition instead.</a>
        </p>
      </noscript>
    </div>
  );
}
