import { WebLayout } from '../web/WebLayout';
import type { PageRoute } from './routes';

export function App({ route }: { route: PageRoute }) {
  return <WebLayout route={route}>{route.render()}</WebLayout>;
}
