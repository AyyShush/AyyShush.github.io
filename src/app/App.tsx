import { RootBoot } from '../boot/RootBoot';
import { HomePage } from '../web/HomePage';
import { WebLayout } from '../web/WebLayout';
import type { PageRoute } from './routes';

/** The root page opens with the shared BIOS (hydrated by entry-home.tsx); the portfolio follows. */
export function App({ route }: { route: PageRoute }) {
  return (
    <>
      {route.path === '/' && (
        <div id="bios">
          <RootBoot />
        </div>
      )}
      <WebLayout route={route}>{route.path === '/' ? <HomePage /> : route.render()}</WebLayout>
    </>
  );
}
