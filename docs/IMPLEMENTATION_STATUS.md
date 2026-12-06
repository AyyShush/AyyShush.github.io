# Implementation status

Branch: `feat/nostalgia-os-v2` (from `master` @ `08fc1d0`). Draft PR #1. Not merged, not deployed.

## Phase 0: audit

- [x] Inventory of legacy pages, CSS, JS, assets and third-party code. Findings are kept outside this public repo.
- [x] Legacy files moved out of the root. Every original file is mapped in `docs/ASSETS.md`; user-facing ones are restored (Phase 6). `CNAME` moved to `public/`.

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
- [x] Boot: superseded by the faithful restoration in Phase 6.
- [x] Control Panel themes saved in localStorage (fails quietly when storage is blocked).
- [x] Youtoob: curated videos; nothing from YouTube loads until the app is opened, and no player until a video is chosen.

## Phase 3: content and blog

- [x] Case studies for Observatory, the Society Discord bots (Agent Smith, VERA, Family Bot) and the homelab, from read-only review of the source repositories and their recorded verification notes. Logical architecture only: no hostnames, ports, paths or IDs.
- [x] Projects can carry verified highlights and an architecture diagram.
- [ ] ViceWave, Instable, Escape and Merlin War stay `confirmed: false` until Aayush confirms roles and wording.
- [x] DevBlog drafts: Nostalgia OS migration, silent telemetry failure, Prometheus vs SQLite, safe bot deployments. Hidden in production, visible in preview builds. None published until reviewed.
- [x] Work with me: services tied to project evidence, engagement steps, no rates or invented clients.
- [x] Contact routes, CV link and availability are build-time variables (`.env.example`), unset by default and validated at build.
- [x] Superseded: the original wallpapers, icons and sounds are restored with Aayush's approval (Phase 6). W95FA and Press Start 2P are SIL OFL 1.1; notices in `public/fonts/`.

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

## Phase 6: original feature restoration (spec 06 and the 6 December spec set)

Per-feature status: `docs/PARITY.md`. Per-asset map: `docs/ASSETS.md`. Awaiting Aayush's review; not marked complete.

- [x] Classic boot with the original text, cadence, keystrokes, processing dots and feedback; startup sound then dial-up ambience; Space skip; boot menu with quick boot and sound toggle; reduced motion; replay; deep links skip the boot.
- [x] Desktop: original icons, labels, positions, selection and double-click; Enter and touch tap; empty first view; right-click menu (About, Themes, Format C:) with keyboard and long-press; Start menu in the original order; speaker toggle; clock and visible date.
- [x] Themes window with the seven original themes, monitor preview and Apply; palettes from `retro.css`.
- [x] Original app interfaces: MSN Messenger (original handles, inactive form), Internet Explorer with Youtoob home and watch pages, File Explorer with Browser Games and project folders, AayushCV.txt.
- [x] OldPortfolio.exe as its own entry with the original scenes and mechanics; historical URLs redirect.
- [ ] Next, after review: Internet Explorer as the reader for projects and DevBlog, Task Manager and status gadgets.

## Tests run (latest batch)

- `npx vitest run`: 44 passed (boot timeline, sound engine, desktop mapping, apps, plus earlier suites).
- `npx tsc --noEmit`, `npx biome ci .`: clean.
- `npm run build`, `npm run size`: pass. Desktop JS 93.0 KB of 100 KB, OldPortfolio JS 79.9 of 90 KB, Web 0 KB. Budgets are now per entry; images, audio and fonts are not counted.
- `node e2e/restoration.mjs` against `vite preview` of the production build: 46 checks passed, including decoding all 12 sounds and real playback state after a click in Chromium.
- Not verified here: listening to the audio by ear, real touch devices, screen readers, real 404 status on Pages.

## Known gaps

- Meta CSP cannot enforce `frame-ancestors` on GitHub Pages.
- `robots.txt` lists AI training crawlers (checked against a current published list, Dec 2026); robots.txt is a request, not access control.
- The browser smoke test should move into CI.
