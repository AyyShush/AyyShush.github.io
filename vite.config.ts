import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { fillPage } from './scripts/page.mjs';

/** In dev, server-render Web edition pages the same way the build prerenders them. */
const webDevSsr = (): Plugin => ({
  name: 'web-dev-ssr',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const path = (req.url ?? '/').split(/[?#]/)[0];
      const isPage =
        req.headers.accept?.includes('text/html') &&
        !path.startsWith('/desktop') &&
        !/\.\w+$/.test(path);
      if (!isPage) return next();
      try {
        const template = await server.transformIndexHtml(path, readFileSync('index.html', 'utf8'));
        const { findRoute, render } = await server.ssrLoadModule('/src/entry-server.tsx');
        const route = findRoute(path);
        res.setHeader('Content-Type', 'text/html');
        res.end(fillPage(template, route, render(route)));
      } catch (e) {
        next(e);
      }
    });
  },
});

/** Allows the Desktop edition to fetch the public status feed if it lives on another origin. */
const statusCsp = (feedUrl?: string): Plugin => ({
  name: 'status-csp',
  transformIndexHtml: (html) =>
    feedUrl
      ? html.replace("connect-src 'self'", `connect-src 'self' ${new URL(feedUrl).origin}`)
      : html,
});

export default defineConfig(({ mode }) => ({
  base: '/',
  plugins: [react(), webDevSsr(), statusCsp(loadEnv(mode, process.cwd(), 'VITE_').VITE_STATUS_URL)],
  build: {
    assetsInlineLimit: 0,
    rollupOptions: { input: { web: 'index.html', desktop: 'desktop/index.html' } },
  },
  test: { include: ['src/**/*.test.{ts,tsx}'] },
}));
