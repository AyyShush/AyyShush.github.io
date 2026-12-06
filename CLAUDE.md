# Nostalgia OS: working rules

Personal portfolio of Aayush Shukla. Retro desktop look, modern static build underneath.
This repository is **public**. Never commit private notes, personal contact details, CV files,
employer material, private hostnames/IPs/paths, tokens or logs, even in unrendered files.

## Commands

- `npm run dev` local dev server (Web pages are server-rendered by a small dev middleware in `vite.config.ts`)
- `npm test` Vitest · `npm run check` Biome lint/format · `npm run typecheck`
- `npm run build` typecheck + client build + SSR build + static prerender into `dist/`
- `npm run size` gzip budget check (fails CI when exceeded)

## Architecture

- Two editions, one content model (`src/content/`). Never duplicate copy between editions.
  - **Web** (default, `/`): `index.html` template, prerendered to static HTML per route, ships **no JavaScript** (CSP `script-src 'none'`).
  - **Desktop** (`/desktop/`): separate Vite entry `desktop/index.html`, client-only React window manager in `src/desktop/`.
  - `src/app/routes.tsx` is the single page table. Desktop window ids are route paths, so new pages appear in both editions automatically.
- Internal links use `AppLink`; the desktop intercepts them to open windows.
- Articles: `content/blog/*.md`, flat frontmatter validated in `src/lib/frontmatter.ts`. Drafts are excluded from production builds. Markdown is rendered by a small safe subset (`src/lib/markdown.tsx`); never add raw HTML rendering.
- Public status: `src/lib/status.ts` validates the public JSON contract; with no `VITE_STATUS_URL` the gadget says "unavailable". Never fake metrics, and never fetch private systems from the browser.

## Content rules

- Only verified claims. No invented metrics, clients, dates, testimonials or skill levels. Mark unconfirmed project wording with `confirmed: false`.
- `profile.contactHref` and `profile.cvHref` stay `null` until Aayush approves a public route.
- British English, no em dashes, concise first person.

## Guardrails

- Keep dependencies minimal (runtime: react, react-dom only). Regular CSS with tokens in `src/styles/tokens.css`.
- Accessibility: semantic HTML, keyboard reachable, visible focus, reduced motion respected, sound off by default.
- Never merge to `master`, deploy, change DNS or force push without Aayush's explicit approval.
- Keep `docs/IMPLEMENTATION_STATUS.md` current after each batch; never mark untested work as verified.
