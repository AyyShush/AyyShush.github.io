import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './app/App';
import { findRoute, NOT_FOUND, type PageRoute, routes } from './app/routes';
import { articleHref, articles } from './content';
import { validateContent } from './content/validate';

export { articleHref, articles, findRoute, NOT_FOUND, routes, validateContent };

export function render(route: PageRoute): string {
  return renderToString(
    <StrictMode>
      <App route={route} />
    </StrictMode>,
  );
}
