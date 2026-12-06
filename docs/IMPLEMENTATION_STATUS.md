# Implementation status

Branch: `feat/nostalgia-os-v2` (from `master` @ `08fc1d0`). Not merged, not deployed.

## Done

### Phase 0: audit

- [x] Inventory of legacy pages, CSS, JS, assets and third-party code. Findings kept outside this public repo.
- [x] Legacy files removed from the branch tree (they remain in Git history). `CNAME` moved to `public/`.
- [x] Reused assets re-encoded with metadata stripped: 5 wallpapers (~0.9 MB total, from ~30 MB of originals), 7 icons at 64px, the W95FA font (12 KB).

### Phase 1: foundation and Web edition

- [x] React 19 + TypeScript + Vite, Biome, Vitest. Runtime dependencies: `react`, `react-dom` only.
- [x] Shared design tokens from the original theme (pink title bars, hard shadows, W95FA, classic chrome) and theme presets.
- [x] Typed content model: profile, experience, projects, services, Markdown articles. Build fails on invalid content.
- [x] Static prerender of every route to HTML, plus `404.html`, `sitemap.xml`, `robots.txt`. Web pages ship **zero JavaScript** and set CSP `script-src 'none'`.
- [x] Dev server renders Web pages through the same SSR path as the build.
- [x] Pages: home, about, projects, project detail, DevBlog index and articles, infrastructure, work with me, 404.
- [x] Status gadget with honest "unavailable" state; contract validator with tests.
- [x] CV and contact shown as not yet available.
- [x] CI workflow: Biome, tests, build, size budget, `npm audit`.

## Tests run

See the PR description for the exact commands and results of the latest batch.

## Known gaps and pending decisions

- Contact route, public CV, freelance availability: awaiting Aayush.
- Projects marked `confirmed: false` show an "Unconfirmed" badge until the wording is approved.
- Rights to confirm: wallpapers, W95FA font licence, MSN/IE-style icons.
- `robots.txt` crawler list should be re-checked against each vendor's current documentation before release.
- GitHub Actions are pinned to tags, not SHAs yet.
- Meta CSP is set; it cannot enforce `frame-ancestors` on GitHub Pages. If the status feed is on another origin, the build adds it to the Desktop `connect-src`.
- With a status feed configured, Web pages link to the live status in the Desktop edition; a build-time snapshot for Web is Phase 4.
- Browser smoke test should move into CI (needs a browser in the runner).
- **Release prerequisite:** GitHub Pages currently builds from the branch. It must be switched to GitHub Actions with a deploy workflow before this branch is merged, or the live site will break.
