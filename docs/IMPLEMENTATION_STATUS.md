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
- [x] Web pages ship **no JavaScript** and set CSP `script-src 'none'`, except `/`, whose only script hydrates the BIOS (spec 02). The dev server renders them through the same SSR path.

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
- [x] ViceWave, Instable, Escape and Merlin's War confirmed from Aayush's CV and the Escape Itch.io page (Phase 10).
- [x] DevBlog: Nostalgia OS migration (devlog, rewritten to match the restoration), silent telemetry failure, Prometheus vs SQLite, safe bot deployments. Published 6 December on Aayush's instruction to complete the DevBlog with verified content; RSS is generated.
- [x] Work with me: services tied to project evidence, engagement steps, no rates or invented clients.
- [x] Contact routes, CV link and availability are build-time variables (`.env.example`), unset by default and validated at build.
- [x] Superseded: the original wallpapers, icons and sounds are restored with Aayush's approval (Phase 6). W95FA and Press Start 2P are SIL OFL 1.1; notices in `public/fonts/`.

## Phase 4: status

- [x] Client validation of the contract with tests (malformed, stale, future timestamps, unknown ids and fields, low coverage).
- [x] Desktop polls the feed when `VITE_STATUS_URL` is set; the build adds the feed origin to the Desktop CSP. Web pages link to live status.
- [x] Dev-only fixtures at `/__dev/status.json` and `/__dev/status-stale.json`, labelled as sample data.
- [x] Aggregate metrics (optional `metrics` in schemaVersion 1): approved ids only (`METRIC_DEFS` in `src/lib/status.ts`: servers reporting, average CPU and memory, fullest disk, containers running, bots ready). Percent 0 to 100, whole counts, below 90% coverage shown as Unknown, unapproved or per-host ids dropped, malformed rejects the feed. Task Manager's Performance tab lists them. Unit and browser tests.
- [ ] Publisher: written and tested on synthetic data outside this repo (aggregates computed before publishing; no host names leave). Not running: needs approval of hosting and the published fields.

## Phase 5: release preparation

- [x] `deploy-pages.yml`: manual trigger only, `master` only, `github-pages` environment, uploads `dist/` only. **Not run, not verified.**
- [x] `wrangler.jsonc` for the Cloudflare preview Worker only (assets, no routes or domains). Preview builds (`VITE_PREVIEW=1`, from the shell or `.env` files) add `X-Robots-Tag: noindex`, block crawling and drop `CNAME`. **Not verified on Cloudflare.**
- [x] Privacy scan in CI and in the deploy job: emails (except approved ones), private IPs, tokens, keys, Discord IDs, plus private patterns from a CI secret.
- [x] CI `browser` job: Chromium against the production build, running the restoration, entry and status suites (Playwright installed with `--no-save`, so it is not a project dependency).
- [ ] Cloudflare preview check fails on every commit. The same build and `wrangler deploy --dry-run` succeed locally (wrangler 4.171.0, 177 assets), and the check output has no log. `.node-version` now pins Node 22 for the build image. The build log in the Cloudflare dashboard is needed to go further.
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

## Phase 7: entry repair (spec 02)

- [x] One shared BIOS on `/`, `/desktop/` and Restart: menu, fictional POST, original command sequence, XP-inspired loading splash, desktop.
- [x] Quick boot is a separate short timeline (about 1.7 s, no typing); classic about 27 s.
- [x] Menu on every plain `/desktop/` visit (`nos.bootSeen` removed); saved mode only highlighted; one-shot hand-off from `/`.
- [x] Skip from any phase, Cancel back to the menu, Restart in the Start menu and Control Panel with an empty desktop.
- [x] Sound off by default, refused playback retried on the next gesture, reused keystroke elements.
- [ ] Manual listening and real touch devices (not possible here).

## Phase 8: native apps (spec 03, batches 2 and 3)

- [x] No generic route windows: every site route maps to a native app (`routeTarget` in `apps.tsx`); a unit test covers every public route.
- [x] One desktop file system (`fs.ts`) for Explorer: Projects by category, project folders with README.txt (Notepad) and Case study.htm (Internet Explorer), Up button, details pane, status bar.
- [x] Internet Explorer shows case studies, DevBlog and contact as pages with shared history (`browser.ts`), Home, Links and an allowlisted address bar; external addresses get the "cannot be displayed" page.
- [x] About Me as System Properties; My Computer with places, logical system map and public status.
- [x] Shared retro primitives: one dialog push button, tabs and group boxes.
- [x] Task Manager (Applications, Performance, About the data) and a desktop status gadget, both on the one shared status reader; honest Unknown and out-of-date states. Checked with synthetic feeds in `e2e/status.mjs`.
- [ ] Live feed: the private publisher is built and tested on synthetic data outside this repo; hosting, storage and published fields await Aayush's approval. Nothing is live.

## Phase 9: Web narrative (spec 04, batch 4)

- [x] Home is a full-width narrative below the BIOS: intro, experience, featured spotlight, living ecosystem, journey, full archive table, technology-to-evidence map, DevBlog and videos, work with me. Sticky chapter nav; no sidebar on the home page.
- [x] Motion: CSS scroll-driven reveal only where supported and only without reduced motion; content never hidden without it.
- [x] All chapters are server-rendered and work without JavaScript; no horizontal overflow at 390 px.
- [ ] Education, dated journey, media inventory and wider archive need owner-verified facts (see the private evidence ledger and blocker list).

## Phase 10: career content (6 December, second brief)

- [x] Experience with dates (Gemba Nov 2022 to Jun 2025, promoted April 2024; freelance Jun 2025 to present) and education (MA Goldsmiths, Distinction; BCA IIPS) from Aayush's CV. No grades, contact details or client contracts.
- [x] New categories: Professional work, XR and simulations. Projects can carry `period`, `context` and a `video` from the shared list; the build rejects unknown videos.
- [x] Case studies: Scaling multiplayer VR training (CV-level detail only), ViceWave, Escape; short write-ups for Foul-Sea, Withdrawal, Driveaholic, Stranded, Somewhere Beyond the Sea, Procedural Ant Farm, Text Adventure, the student portal; listings for Oh, how do I breathe?, Instable, Moonshine Crusaders, Merlin's War, GTA San Andreas mods.
- [x] Desktop: every project folder with a video has `Video.url`, which opens it in Youtoob; Youtoob video pages link back to the case study. Links written as `/desktop/#...` open in place on the desktop.
- [x] Home journey, About and AayushCV.txt show education and the recommendation quote.
- [x] Videos page (`/videos/`, no JavaScript): every Youtoob video with links to YouTube, Youtoob (`/desktop/#video:<id>`) and its case study. On the desktop it opens Youtoob.
- [x] OldPortfolio.exe skill bars: all 14 checked against the original `indexold.html` values in the browser suite.
- [ ] Vlogs: none published. The YouTube channel cannot be read automatically, so only the 15 original videos are listed.
- [x] From Aayush's pasted Itch.io and YouTube descriptions: Woodland Whispers Coffeehouse (with team credits) and S.U.C.K. added; Instable, Escape, Oh, how do I breathe?, Somewhere Beyond the Sea, Procedural Ant Farm, Moonshine Crusaders and Driveaholic expanded. Real names of friends in the Escape description are left out.
- [ ] Not published: The Choice and other leads whose title, role or date is not confirmed.

## Phase 11: coherence, content and telemetry (6 December, third brief)

- [x] Telemetry inventory (private): Observatory hosts, containers, AMP game servers, ViceWave health, alerts; Society bot readiness, gateway latency, community daily totals (from Smith only); Smith AI backend, queue and workers. Minecraft player counts and 24-hour AI request totals are not available, and are said so rather than shown.
- [x] Contract: 17 approved aggregates in five groups (infrastructure, applications, Minecraft, Discord, AI), units percent, count, hours and ms, each with its period. Unknown below 90% coverage.
- [x] Task Manager: Applications, Infrastructure, Minecraft, Discord, AI and About the data tabs. Five desktop gadgets (status on by default), switched in Control Panel > Gadgets, title bars in the theme accent.
- [x] Home page: live telemetry panel hydrated by the root script (72.3 KB of 75). `/infrastructure/` lists what is published, with no JavaScript.
- [x] One case study per project: README.txt copies, the duplicate game folders in Browser Games and the second AayushCV.txt are gone; sections link to the DevBlog article that covers them in depth, which is then not listed twice.
- [x] DevBlog holds technical articles, devlogs and notes only (case studies live with projects). Videos page separates demonstrations from other videos; no vlogs yet.
- [x] Claims re-checked: bot test counts updated from the repository (1,500+ tests, 196 files), Nostalgia OS case study rewritten to match the current build, an unsupported causal claim removed from the Gemba study.
- [ ] Publisher: R2 upload added and tested (AWS SigV4 example), deployment guide written privately. Not running until Aayush approves.

## Acceptance run (6 December)

- `npm ci`, `npm audit --omit=dev --audit-level=high` (0 vulnerabilities), `npm test`, `npm run build`, `npm run size`, privacy scan: all exit 0.
- Home, Web projects, a case study, the desktop, Projects, a case study in Internet Explorer and About Me captured at 1440x900, 1280x720, 768x1024, 390x844 and 320x568: no horizontal overflow, no page errors.
- Waiting on Aayush: manual listening, real devices and screen readers, the blocker list (education, dates, CVs, contact route, archive additions), feed hosting and fields, merge and deployment.

## Tests run (latest batch)

- `npx vitest run`: 66 passed (native app routing, file system, address allowlist, boot state machine, hand-off, sound lifecycle, desktop mapping, apps, earlier suites).
- `npx tsc --noEmit`, `npx biome ci .`: clean.
- `npm run build`, `npm run size`: pass. Root `/` JS 70.6 KB of 75 KB (React plus the shared boot module, the same chunks `/desktop/` loads); other Web pages 0 KB; Desktop 95.0 of 100 KB (larger apps load on first open); OldPortfolio 80.2 of 90 KB.
- `node e2e/entry.mjs` against `vite preview` of the production build: 61 checks passed (no-JS root and all home chapters and routes, root vs desktop BIOS geometry at five viewports, scroll and no auto-boot, keyboard, mouse and touch for both modes, measured phases: quick about 1.7 s, classic about 26.4 s, skip early/mid/splash, cancel, restart, back and refresh, revisit, preference override, deep links, reduced motion, audio allowed/refused/mute/replay).
- `node e2e/restoration.mjs`: 63 checks passed (now including the native apps and Task Manager).
- `node e2e/status.mjs` against a build with a test feed URL: 8 checks passed (fresh, stale, malformed, error, unknown ids dropped, one shared request).
- Not verified here: listening by ear, real touch devices, screen readers, real 404 status on Pages. The browser checks are not in CI (Playwright is not a project dependency).

## Known gaps

- Meta CSP cannot enforce `frame-ancestors` on GitHub Pages.
- `robots.txt` lists AI training crawlers (checked against a current published list, Dec 2026); robots.txt is a request, not access control.
- The browser smoke test should move into CI.
