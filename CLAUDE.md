# Nostalgia OS: working rules

Personal portfolio of Aayush Shukla. This repository is **public**. Never commit private notes,
personal contact details, CV files, employer material, private hostnames/IPs/paths, tokens or logs,
even in unrendered files. Private specs and reports live outside the repo.

## Source of truth

- The original Nostalgia OS (master at `08fc1d0`) is the visual and behavioural baseline. Every
  original experience is preserved, improved in place, or changed only with Aayush's explicit
  approval. Never silently remove or simplify a feature; Git history is not preservation.
- Classic boot keeps the original text and full cadence (100 ms per character, processing dots,
  feedback pauses, keystrokes, startup sound then dial-up ambience). Quick boot is additive.
- Shared data, distinct UI: Messenger looks like Messenger, the browser like a browser, Explorer
  like Explorer. Do not replace app interfaces with generic shared views.
- Click selects and double-click opens on the desktop; Enter and a touch tap also open. The
  desktop starts empty unless a deep link opens a window.

## Commands

- `npm run dev` · `npm test` (Vitest) · `npm run check` (Biome) · `npm run typecheck`
- `npm run build` typecheck + client build + SSR build + static prerender into `dist/`
- `npm run size` per-entry gzip budgets · `node scripts/privacy-scan.mjs dist src content public docs`
- `node e2e/restoration.mjs` and `node e2e/entry.mjs` browser checks against `vite preview`
- `VITE_PREVIEW=1 npm run build` Cloudflare preview build: drafts visible, noindex, no CNAME

## Architecture

- One content model (`src/content/`), three entries: Web (`index.html`, prerendered; only `/`
  carries a script, `src/entry-home.tsx`, which hydrates the BIOS section and the live telemetry panel; every other page has no
  JavaScript and CSP `script-src 'none'`), Desktop (`desktop/index.html`, React window manager in
  `src/desktop/`), OldPortfolio.exe archive (`oldportfolio/index.html`).
- One BIOS (`src/boot/`): `machine.ts` timeline, `BootScreen.tsx`, `boot.css`, used on `/`,
  `/desktop/` and Restart. Plain `/desktop/` visits always show the menu; deep links, `?boot=skip`
  and the one-shot root hand-off (`handoff.ts`) go straight to the desktop. No "seen" flags.
- `src/app/routes.tsx` is the page table; desktop window ids are route paths plus the original
  apps in `src/desktop/apps.tsx`. Internal links use `AppLink`.
- Sound (`src/boot/sound.ts`) is off until enabled, plays only after a user gesture, never runs two loops, swallows
  rejected `play()` and remembers the preference.
- Markdown is a small safe subset; never add raw HTML rendering. Status data goes through
  `src/lib/status.ts`; never fake metrics or fetch private systems from the browser.

## Content and assets

- Only verified claims. No invented metrics, clients, dates or testimonials. Unconfirmed project
  wording uses `confirmed: false`. Contact routes, CV and availability come from `VITE_*` build
  variables; unset means "not available yet". British English, no em dashes.
- Original assets are restored with Aayush's approval (see `docs/ASSETS.md`). Old personal email,
  location, age and the old form endpoint stay out. Simulated retro values are labelled as such.

## Guardrails

- Runtime dependencies: react and react-dom only. Regular CSS.
- Accessibility: semantic HTML, keyboard reachable, visible focus, reduced motion respected.
- Never merge to `master`, deploy, change DNS, Pages or Cloudflare settings, or force push without
  Aayush's explicit approval. `deploy-pages.yml` stays manual-only.
- Never name private hosts, ports, paths or IDs anywhere in this repo (scan patterns live in a CI secret).
- Keep `docs/IMPLEMENTATION_STATUS.md` current; never mark untested work as verified.
