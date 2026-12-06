import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './app/App';
import { getRoutes, NOT_FOUND, type PageRoute } from './app/routes';
import { validateContent } from './content/validate';

export { getRoutes, NOT_FOUND, validateContent };

export function render(route: PageRoute): string {
  return renderToString(
    <StrictMode>
      <App route={route} path={route.path} />
    </StrictMode>,
  );
}
