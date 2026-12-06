# Implementation status

Branch: `feat/nostalgia-os-v2` (from `master` @ `08fc1d0`). Draft PR #1. Not merged, not deployed.

## Phase 0: audit
- [x] Inventory of legacy pages, CSS, JS, assets and third-party code. Findings are kept outside this public repo.
- [x] Legacy files removed from the branch tree (they remain in Git history). `CNAME` moved to `public/`.

## Phase 1: foundation and Web edition
- [x] React 19 + TypeScript + Vite, Biome, Vitest. Runtime dependencies: `react`, `react-dom` only.
- [x] Design tokens from the original theme (pink title bars, hard shadows, W95FA, classic chrome) and theme presets.
- [x] Typed content model: profile, experience, projects, services, Markdown articles. The build fails on invalid content.
- [x] One route table (`src/app/routes.tsx`) prerendered to static HTML per page, plus `404.html`, `sitemap.xml`, `robots.txt` and `rss.xml` (only when something is published).
- [x] Web pages ship **no JavaScript** and set CSP `script-src 'none'`. The dev server renders them through the same SSR path.

## Phase 2: Desktop edition
- [x] Separate `/desktop/` entry. Window ids are route paths, so every Web page has a window and a deep link (`/desktop/#/projects/observatory/`).
- [x] Windows: focus order, drag (pointer events, touch included), resize, minimise/restore, maximise, close, clamped to the viewport. Arrow keys move a focused title bar.
- [x] Taskbar, Start menu (keyboard support, Escape returns focus), clock, desktop icons with the classic names, Web edition link.
- [x] Single full-width window under 768px; other windows stay mounted, just hidden.
- [x] Boot: Classic (~2.6 s) and Quick (~1.1 s), skip button from the first frame, Space/Enter/Escape, once per session, never with reduced motion, no sound. Replay from Control Panel.
- [x] Control Panel themes saved in localStorage (fails quietly when storage is blocked).
- [x] Youtoob: curated videos; nothing from YouTube loads until the app is opened, and no player until a video is chosen.

## Phase 3: content and blog
- [x] Case studies for Observatory, the Society Discord bots (Agent Smith, VERA, Family Bot) and the homelab, from read-only review of the source repositories and their recorded verification notes. Logical architecture only: no hostnames, ports, paths or IDs.
- [x] Projects can carry verified highlights and an architecture diagram.
- [ ] ViceWave, Instable, Escape and Merlin War stay `confirmed: false` until Aayush confirms roles and wording.
- [x] DevBlog drafts: Nostalgia OS migration, silent telemetry failure, Prometheus vs SQLite, safe bot deployments. Hidden in production, visible in preview builds. None published until reviewed.
- [x] Work with me: services tied to project evidence, engagement steps, no rates or invented clients.
- [x] Contact routes, CV link and availability are build-time variables (`.env.example`), unset by default and validated at build.
- [x] Original generated wallpapers (five themes) and original SVG icons replace assets with unclear rights. W95FA is SIL OFL 1.1; notice in `public/fonts/`.

## Phase 4: status
- [x] Client validation of the contract with tests (malformed, stale, future timestamps, unknown ids and fields, low coverage).
- [x] Desktop polls the feed when `VITE_STATUS_URL` is set; the build adds the feed origin to the Desktop CSP. Web pages link to live status.
- [x] Dev-only fixtures at `/__dev/status.json` and `/__dev/status-stale.json`, labelled as sample data.
- [ ] Publisher: designed (private document), not built. Needs approval of public ids, state rules and hosting.

## Phase 5: release preparation
- [x] `deploy-pages.yml`: manual trigger only, `master` only, `github-pages` environment, uploads `dist/` only. **Not run, not verified.**
- [x] `wrangler.jsonc` for the Cloudflare preview Worker only (assets, no routes or domains). Preview builds (`VITE_PREVIEW=1`, from the shell or `.env` files) add `X-Robots-Tag: noindex`, block crawling and drop `CNAME`. **Not verified on Cloudflare.**
- [x] Privacy scan in CI and in the deploy job: emails (except approved ones), private IPs, tokens, keys, Discord IDs, plus private patterns from a CI secret.
- [ ] Pin Actions to commit SHAs.
- [ ] Release steps for Aayush: switch the Pages source to GitHub Actions, set repository variables, approve the environment, run the workflow.

## Tests run (latest batch)
- `npx vitest run`: 26 passed.
- `npx tsc --noEmit`, `npx biome check .`: clean.
- `npm run build`, `npm run size`: pass (Desktop JS ~85 KB of a 90 KB gzip budget, CSS 5.6 of 8 KB).
- `node scripts/privacy-scan.mjs dist src content public docs`: clean.
- Headless Chrome smoke test of the production build (local script, not in CI): 14 pages at 360px (200, no scripts, no overflow), all internal links, and the desktop flows above. 22 checks passed.
- Not verified here: real 404 status on Pages, YouTube thumbnails (blocked in the sandbox), real touch devices, screen readers.

## Known gaps
- Meta CSP cannot enforce `frame-ancestors` on GitHub Pages.
- `robots.txt` lists AI training crawlers (checked against a current published list, Dec 2026); robots.txt is a request, not access control.
- The browser smoke test should move into CI.
