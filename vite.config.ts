import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { fillPage, withScripts } from './scripts/page.mjs';

const devStatus = (generatedAt: Date) => ({
  schemaVersion: 1,
  generatedAt: generatedAt.toISOString(),
  services: [
    { id: 'website', state: 'operational', availability: null },
    { id: 'society', state: 'degraded', availability: null },
    { id: 'vicewave', state: 'unknown', availability: null },
  ],
  // Sample aggregates, labelled as dev fixtures; never part of a build.
  metrics: [
    {
      id: 'infra.cpu_avg',
      unit: 'percent',
      value: 12.5,
      windowSeconds: 3600,
      coverageSeconds: 3600,
    },
  ],
});

/** In dev, server-render Web edition pages the same way the build prerenders them. */
const webDevSsr = (): Plugin => ({
  name: 'web-dev-ssr',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const path = (req.url ?? '/').split(/[?#]/)[0];
      // Development-only status fixtures. Never part of a build.
      const fixture = /^\/__dev\/status(-stale)?\.json$/.exec(path);
      if (fixture) {
        const age = fixture[1] ? 60 * 60_000 : 30_000;
        res.setHeader('Content-Type', 'application/json');
        return res.end(JSON.stringify(devStatus(new Date(Date.now() - age))));
      }
      const isPage =
        req.headers.accept?.includes('text/html') &&
        !path.startsWith('/desktop') &&
        !path.startsWith('/oldportfolio') &&
        !/\.\w+$/.test(path);
      if (!isPage) return next();
      try {
        let html = readFileSync('index.html', 'utf8');
        // The root BIOS script; dev also drops the CSP so Vite's inline refresh preamble runs.
        if (path === '/')
          html = withScripts(
            html,
            '<script type="module" src="/src/entry-home.tsx"></script>',
          ).replace(/<meta\s+http-equiv="Content-Security-Policy"[^>]*>/, '');
        const template = await server.transformIndexHtml(path, html);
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
    // prerender.mjs reads the manifest to add the root BIOS script to "/" only, then deletes it.
    manifest: true,
    rollupOptions: {
      input: {
        web: 'index.html',
        desktop: 'desktop/index.html',
        oldportfolio: 'oldportfolio/index.html',
        home: 'src/entry-home.tsx',
      },
    },
  },
  test: { include: ['src/**/*.test.{ts,tsx}'] },
}));
