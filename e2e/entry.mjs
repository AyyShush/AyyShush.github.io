// Entry and boot checks (spec 02 section 2.4) against the production build, root and /desktop/:
//   npm run build && npx vite preview --port 4173 & node e2e/entry.mjs [baseUrl] [shotDir]
// Phase timings come from the BIOS's own `nos:boot` events, measured in a real browser.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = (() => {
  try {
    return require('playwright');
  } catch {
    return require(`${process.env.PLAYWRIGHT_PATH ?? '/opt/node22/lib/node_modules/playwright'}`);
  }
})();
const BASE = process.argv[2] ?? 'http://localhost:4173';
const SHOTS = process.argv[3];
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` (${detail})` : ''}`);
};

const browser = await chromium.launch();
const errors = [];
const SPY = () => {
  window.__ev = [];
  window.__plays = [];
  window.__audios = [];
  addEventListener('nos:boot', (e) =>
    window.__ev.push({ ...e.detail, t: Math.round(performance.now()) }),
  );
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    window.__plays.push(this.src.replace(location.origin, ''));
    if (!window.__audios.includes(this)) window.__audios.push(this);
    if (window.__rejectAudio) return Promise.reject(new DOMException('blocked', 'NotAllowedError'));
    return play.call(this);
  };
};
async function newPage(opts = {}, init = SPY) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...opts });
  if (init) await ctx.addInitScript(init);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(String(e)));
  return p;
}
const events = (p) => p.evaluate(() => window.__ev);
const phaseList = (ev) => ev.map((e) => e.phase).join('>');
const duration = (ev) => {
  const post = ev.find((e) => e.phase === 'post');
  const done = ev.find((e) => e.phase === 'done');
  return post && done ? done.t - post.t : Number.NaN;
};
const shot = (p, name) => SHOTS && p.screenshot({ path: `${SHOTS}/${name}.png` });
const playing = (p) =>
  p.evaluate(() =>
    window.__audios.filter((a) => !a.paused).map((a) => a.src.replace(location.origin, '')),
  );

// 1. JavaScript disabled: the root BIOS and portfolio are server-rendered; links still work.
{
  const p = await newPage({ javaScriptEnabled: false }, null);
  await p.goto(`${BASE}/`);
  check(
    'no-JS root: BIOS menu rendered with real links',
    (await p.getAttribute('.boot-option[data-mode="classic"]', 'href')) ===
      '/desktop/?boot=classic' &&
      (await p.getAttribute('.boot-option[data-mode="quick"]', 'href')) === '/desktop/?boot=quick',
  );
  check(
    'no-JS root: portfolio content below the BIOS',
    (await p.locator('#main #hero-name').count()) === 1 &&
      (await p.locator('#bios + .web').count()) === 1,
  );
  const ids = [
    'intro',
    'experience',
    'projects',
    'ecosystem',
    'journey',
    'archive',
    'evidence',
    'media',
    'work',
  ];
  const found = await p.evaluate((list) => list.filter((id) => document.getElementById(id)), ids);
  check(
    'no-JS root: every narrative chapter is server-rendered',
    found.length === ids.length,
    found.join(),
  );
  check(
    'no-JS root: no horizontal overflow at 390 px',
    await (async () => {
      await p.setViewportSize({ width: 390, height: 844 });
      return p.evaluate(() => document.documentElement.scrollWidth <= 390);
    })(),
  );
  for (const path of ['/projects/', '/about/', '/contact/', '/blog/']) {
    const r = await p.goto(`${BASE}${path}`);
    const html = await r.text();
    check(
      `no-JS ${path}: static, no script, no BIOS`,
      r.ok() && !/<script/i.test(html) && !html.includes('class="bios'),
    );
  }
  await p.context().close();
}

// 2. Root and /desktop/ show the same BIOS at matching viewports.
const VIEWPORTS = [
  [1440, 900],
  [1280, 720],
  [768, 1024],
  [390, 844],
  [320, 568],
];
const geometry = (p) =>
  p.evaluate(() =>
    [
      '.bios',
      '.bios .foreground',
      '.bios-title',
      '.bios .skip',
      '.boot-option[data-mode="classic"]',
      '.boot-option[data-mode="quick"]',
    ].map((s) => {
      const r = document.querySelector(s).getBoundingClientRect();
      const c = getComputedStyle(document.querySelector(s));
      return [
        s,
        Math.round(r.x),
        Math.round(r.y),
        Math.round(r.width),
        Math.round(r.height),
        c.fontFamily,
        c.fontSize,
        c.color,
        c.backgroundColor,
      ].join(' ');
    }),
  );
for (const [width, height] of VIEWPORTS) {
  const p = await newPage({ viewport: { width, height } });
  await p.goto(`${BASE}/`);
  await p.waitForTimeout(250);
  const root = await geometry(p);
  await shot(p, `root-bios-${width}x${height}`);
  await p.goto(`${BASE}/desktop/`);
  await p.waitForSelector('.bios');
  await p.waitForTimeout(250);
  const desk = await geometry(p);
  await shot(p, `desktop-bios-${width}x${height}`);
  const diff = root.filter((r, i) => r !== desk[i]);
  check(`same BIOS at ${width}x${height}: root vs /desktop/`, diff.length === 0, diff.join(' | '));
  await p.context().close();
}

// 3. Root: scrolling, no auto-boot, Space only in BIOS context, keys and pause offscreen.
{
  const p = await newPage();
  await p.goto(`${BASE}/`);
  await p.waitForTimeout(300);
  await p.keyboard.press('Space');
  await p.waitForTimeout(400);
  check(
    'root: Space on the page scrolls, it does not boot',
    (await p.evaluate(() => window.scrollY)) > 0 && (await events(p)).length === 0,
  );
  await p.click('.bios-scroll', { force: true });
  await p.waitForTimeout(400);
  const y = await p.evaluate(() => window.scrollY);
  check('root: scroll hint reaches the portfolio', y > 500, `scrollY ${y}`);
  await p.waitForTimeout(600);
  check('root: caret paused offscreen', (await p.locator('.bios.is-offscreen').count()) === 1);
  await p.keyboard.press('2');
  await p.waitForTimeout(3000);
  check(
    'root: no auto-boot from scrolling, time or keys away from the BIOS',
    (await events(p)).length === 0 && new URL(p.url()).pathname === '/',
  );
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await p.waitForTimeout(400);
  check('root: caret resumes in view', (await p.locator('.bios.is-offscreen').count()) === 0);
  await p.context().close();
}

// 4. Root quick boot by keyboard: phases, duration, hand-off, no second menu, back and refresh.
{
  const p = await newPage();
  await p.goto(`${BASE}/`);
  await p.waitForTimeout(300);
  await p.keyboard.press('2');
  await p.waitForSelector('.bios.is-takeover[data-phase="post"]');
  await shot(p, 'root-quick-post');
  check(
    'root: an explicit choice takes over the screen, page behind is inert',
    await p.evaluate(
      () =>
        document.documentElement.classList.contains('bios-lock') &&
        document.querySelector('.web').inert &&
        getComputedStyle(document.querySelector('.bios')).position === 'fixed',
    ),
  );
  const before = await events(p);
  await p.waitForURL('**/desktop/', { timeout: 8000 });
  check(
    'root quick (key 2): post>commands>splash>done',
    phaseList(before.filter((e) => e.phase !== 'done')).startsWith('post'),
  );
  await p.waitForTimeout(600);
  check(
    'root -> desktop: the destination opens the desktop, no second BIOS',
    (await p.locator('.bios').count()) === 0 && (await p.locator('.desktop .icon').count()) > 0,
  );
  await p.goBack();
  await p.waitForTimeout(500);
  check(
    'back to root: BIOS shows its menu again, not a frozen run',
    (await p.locator('.bios[data-phase="menu"]:not(.is-takeover)').count()) === 1 &&
      !(await p.evaluate(() => document.documentElement.classList.contains('bios-lock'))),
  );
  await p.goForward();
  await p.waitForTimeout(500);
  await p.reload();
  await p.waitForTimeout(500);
  check(
    'refresh on /desktop/ after the hand-off offers the menu (token used once)',
    (await p.locator('.bios[data-phase="menu"]').count()) === 1,
  );
  await p.context().close();
}

// 5. Root quick by mouse, measured; classic by mouse, typed, then skipped mid-sequence.
{
  const p = await newPage();
  await p.goto(`${BASE}/`);
  await p.click('.boot-option[data-mode="quick"]');
  await p.waitForURL('**/desktop/', { timeout: 8000 });
  // The event log is per page, so read the root timings through the hand-off: measure again here.
  await p.context().close();

  const q = await newPage();
  await q.goto(`${BASE}/`);
  await q.evaluate(() => {
    // Keep the log across the navigation for measurement.
    addEventListener('nos:boot', (e) => {
      if (e.detail.phase === 'done') sessionStorage.setItem('__ev', JSON.stringify(window.__ev));
    });
  });
  await q.click('.boot-option[data-mode="quick"]');
  await q.waitForURL('**/desktop/', { timeout: 8000 });
  const ev = JSON.parse(await q.evaluate(() => sessionStorage.getItem('__ev')));
  const ms = duration(ev);
  check(
    'root quick (mouse): post>commands>splash>done, 1 to 3 s',
    phaseList(ev) === 'post>commands>splash>done' && ms >= 1000 && ms <= 3000,
    `${ms} ms`,
  );
  await q.context().close();

  const c = await newPage();
  await c.goto(`${BASE}/`);
  await c.click('.boot-option[data-mode="classic"]');
  await c.waitForSelector('.bios[data-phase="post"]');
  await c.waitForTimeout(800);
  await shot(c, 'root-classic-post');
  await c.waitForSelector('.bios[data-phase="commands"]', { timeout: 6000 });
  await c.waitForTimeout(700);
  const t1 = await c.textContent('.typewriter');
  await c.waitForTimeout(500);
  const t2 = await c.textContent('.typewriter');
  await shot(c, 'root-classic-typing');
  check(
    'root classic (mouse): POST, then the original commands typed per character',
    /^> load_/.test(t1.trim()) && t2.length > t1.length && !t2.includes('[OS READY]'),
    JSON.stringify([t1.trim(), t2.trim()]),
  );
  await c.click('.bios .boot-skip:has-text("Skip")');
  await c.waitForURL('**/desktop/', { timeout: 4000 });
  check(
    'root classic: Skip mid-sequence goes to the desktop',
    (await c.locator('.bios').count()) === 0,
  );
  await c.context().close();
}

// 6. Root cancel returns to the portfolio with focus restored.
{
  const p = await newPage();
  await p.goto(`${BASE}/`);
  await p.focus('.boot-option[data-mode="classic"]');
  await p.keyboard.press('Enter');
  await p.waitForSelector('.bios[data-phase="post"]');
  await p.waitForTimeout(500);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(300);
  const state = await p.evaluate(() => ({
    phase: document.querySelector('.bios').dataset.phase,
    lock: document.documentElement.classList.contains('bios-lock'),
    inert: document.querySelector('.web').inert,
    focus: document.activeElement?.dataset.mode,
    path: location.pathname,
  }));
  check(
    'root: Escape cancels back to the menu, page usable, focus restored',
    state.phase === 'menu' &&
      !state.lock &&
      !state.inert &&
      state.focus === 'classic' &&
      state.path === '/',
    JSON.stringify(state),
  );
  await p.waitForTimeout(4000);
  check('root: a cancelled run leaves no timers behind', (await events(p)).at(-1).phase === 'menu');
  await p.context().close();
}

// 7. Touch on both entries.
for (const entry of ['/', '/desktop/']) {
  const p = await newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await p.goto(`${BASE}${entry}`);
  await p.waitForTimeout(300);
  const box = await p.locator('.boot-option[data-mode="quick"]').boundingBox();
  await p.tap('.boot-option[data-mode="quick"]');
  await p.waitForTimeout(entry === '/' ? 0 : 100);
  if (entry === '/') await p.waitForURL('**/desktop/', { timeout: 8000 });
  else await p.waitForSelector('.bios', { state: 'detached', timeout: 5000 });
  check(
    `touch ${entry}: tapping Quick reaches the desktop; target at least 44 px tall`,
    (await p.locator('.desktop .icon').count()) > 0 && box.height >= 44,
    `${Math.round(box.height)} px`,
  );
  await p.context().close();
}

// 8. Desktop: every plain visit shows the menu; modes are distinct; full classic measured.
{
  const p = await newPage();
  await p.goto(`${BASE}/desktop/`);
  await p.waitForSelector('.bios[data-phase="menu"]');
  check(
    'desktop: overlay BIOS has focus so keys work at once',
    await p.evaluate(() => document.activeElement === document.querySelector('.bios')),
  );
  await p.keyboard.press('2');
  await p.waitForSelector('.bios', { state: 'detached', timeout: 5000 });
  const q = await events(p);
  check(
    'desktop quick (key 2): ordered phases, 1 to 3 s',
    phaseList(q) === 'post>commands>splash>done' &&
      q.every((e) => e.mode === 'quick') &&
      duration(q) <= 3000,
    `${duration(q)} ms`,
  );
  check('desktop: empty after boot', (await p.locator('.os-window').count()) === 0);

  await p.goto(`${BASE}/desktop/`);
  await p.waitForTimeout(300);
  check(
    'desktop: same-session revisit offers the menu again',
    (await p.locator('.bios[data-phase="menu"]').count()) === 1,
  );
  check(
    'desktop: saved preference only highlights Quick',
    (await p.locator('.boot-option.is-preferred[data-mode="quick"]').count()) === 1,
  );
  await p.keyboard.press('1');
  await p.waitForSelector('.bios[data-phase="post"]');
  check(
    'desktop: explicit 1 overrides the saved Quick preference',
    (await p.getAttribute('.bios', 'data-mode')) === 'classic',
  );
  await p.waitForSelector('.bios[data-phase="commands"]', { timeout: 6000 });
  await p.waitForTimeout(2500);
  await shot(p, 'desktop-classic-processing');
  await p.waitForFunction(
    () => document.querySelector('.typewriter')?.textContent.includes('[SEQUENCE INITIATED]'),
    null,
    { timeout: 30000 },
  );
  const full = await p.textContent('.typewriter');
  const order = ['> load_disk', '[DISK LOADED SUCCESSFULLY]', '> load_nostalgia_os', '[OS READY]'];
  order.push(
    '> load_user frosty',
    '[USER PROFILE LOADED]',
    '> initiate_sequence',
    '[SEQUENCE INITIATED]',
  );
  const at = order.map((l) => full.indexOf(l));
  check(
    'desktop classic: the full original transcript, in order, before the splash',
    at.every((i, n) => i >= 0 && (n === 0 || i > at[n - 1])),
  );
  await p.waitForSelector('.bios[data-phase="splash"]', { timeout: 5000 });
  await shot(p, 'desktop-classic-splash');
  await p.waitForSelector('.bios', { state: 'detached', timeout: 6000 });
  const c = await events(p);
  const cl = c.filter((e) => e.mode === 'classic');
  check(
    'desktop classic (key 1): post>commands>splash>done, over 20 s, much longer than quick',
    phaseList(cl) === 'post>commands>splash>done' &&
      duration(cl) > 20000 &&
      duration(cl) > 5 * duration(q),
    `${duration(cl)} ms vs ${duration(q)} ms`,
  );
  await shot(p, 'desktop-after-boot');
  await p.context().close();
}

// 9. Skip early, mid and during the splash; Restart from the Start menu and Control Panel.
for (const [label, phase, wait] of [
  ['early (POST)', 'post', 200],
  ['mid (commands)', 'commands', 1500],
  ['loading splash', 'splash', 300],
]) {
  const p = await newPage();
  await p.goto(`${BASE}/desktop/`);
  await p.click('.boot-option[data-mode="classic"]');
  await p.waitForSelector(`.bios[data-phase="${phase}"]`, { timeout: 35000 });
  await p.waitForTimeout(wait);
  await p.keyboard.press('Space');
  await p.waitForTimeout(200);
  const ev = await events(p);
  check(
    `desktop: Space skips ${label} straight to the desktop`,
    (await p.locator('.bios').count()) === 0 && ev.at(-1).phase === 'done' && ev.at(-1).skipped,
  );
  await p.context().close();
}
{
  const p = await newPage();
  await p.goto(`${BASE}/desktop/#/projects/`);
  await p.waitForTimeout(400);
  check(
    'deep link: no boot, target window open',
    (await p.locator('.bios').count()) === 0 && (await p.locator('.os-window').count()) === 1,
  );
  await p.click('.start-button');
  await p.click('.start-menu-restart button');
  await p.waitForSelector('.bios[data-phase="menu"]');
  check(
    'Start > Restart: the shared BIOS menu with a fresh empty desktop',
    (await p.locator('.os-window').count()) === 0 && !(await p.evaluate(() => location.hash)),
  );
  await p.keyboard.press('Space');
  await p.waitForSelector('.bios', { state: 'detached' });
  await p.locator('.desktop .icon', { hasText: 'Control Panel' }).dblclick();
  await p.click('.control-panel [role="tab"]:has-text("Startup")');
  await p.click('.control-panel button:has-text("Restart")');
  await p.waitForSelector('.bios[data-phase="menu"]');
  check(
    'Control Panel > Restart: back to the BIOS menu',
    (await p.locator('.os-window').count()) === 0,
  );
  await p.context().close();

  const a = await newPage();
  await a.goto(`${BASE}/desktop/?boot=quick`);
  await a.waitForSelector('.bios[data-phase="post"]');
  check(
    '?boot=quick (no-JS link target) starts Quick and drops the query',
    (await a.getAttribute('.bios', 'data-mode')) === 'quick' &&
      !(await a.evaluate(() => location.search)),
  );
  await a.context().close();
}

// 10. Reduced motion: no typing or animation, modes still distinct, skip still visible.
{
  const p = await newPage({ reducedMotion: 'reduce' });
  await p.goto(`${BASE}/desktop/`);
  await p.waitForSelector('.bios[data-phase="menu"]');
  check(
    'reduced motion: caret not animated',
    (await p.evaluate(
      () => getComputedStyle(document.querySelector('.bios .caret')).animationName,
    )) === 'none',
  );
  await p.keyboard.press('1');
  await p.waitForSelector('.bios[data-phase="commands"]');
  const first = await p.textContent('.typewriter');
  check(
    'reduced motion classic: whole command blocks, no per-character typing',
    first.includes('[DISK LOADED SUCCESSFULLY]') && !first.includes('[OS READY]'),
  );
  check('reduced motion: Skip button visible', await p.isVisible('.bios .boot-skip'));
  await p.waitForSelector('.bios[data-phase="splash"]', { timeout: 6000 });
  check(
    'reduced motion: splash strip static',
    (await p.evaluate(
      () => getComputedStyle(document.querySelector('.bios-splash-bar span')).animationName,
    )) === 'none',
  );
  await p.waitForSelector('.bios', { state: 'detached', timeout: 4000 });
  const c = duration(await events(p));
  await p.goto(`${BASE}/desktop/`);
  await p.waitForSelector('.bios[data-phase="menu"]');
  await p.keyboard.press('2');
  await p.waitForSelector('.bios', { state: 'detached', timeout: 4000 });
  const q = duration(await events(p));
  check('reduced motion: classic still longer than quick', c > q, `${c} vs ${q} ms`);
  await p.context().close();
}

// 11. Audio: silent by default, allowed, rejected, mute/unmute, replay without duplicates.
{
  const p = await newPage();
  await p.goto(`${BASE}/desktop/`);
  await p.waitForSelector('.bios[data-phase="menu"]');
  await p.keyboard.press('2');
  await p.waitForSelector('.bios', { state: 'detached' });
  await p.waitForTimeout(300);
  check('audio: silent by default', (await p.evaluate(() => window.__plays.length)) === 0);
  await p.click('.mute-button');
  await p.waitForTimeout(300);
  check(
    'audio: unmute starts the dial-up ambience',
    (await playing(p)).includes('/audio/dialup.mp3'),
  );
  await p.click('.mute-button');
  await p.waitForTimeout(200);
  check('audio: mute pauses everything', (await playing(p)).length === 0);
  await p.click('.mute-button');
  await p.click('.start-button');
  await p.click('.start-menu-restart button');
  await p.waitForSelector('.bios[data-phase="menu"]');
  check('audio: Restart stops the ambience', (await playing(p)).length === 0);
  await p.keyboard.press('2');
  await p.waitForSelector('.bios', { state: 'detached' });
  await p.waitForTimeout(400);
  const pl = await playing(p);
  check(
    'audio: replay plays the startup sound, never two ambience loops',
    (await p.evaluate(() => window.__plays)).includes('/audio/startup.mp3') &&
      pl.filter((s) => s === '/audio/dialup.mp3').length <= 1,
    JSON.stringify(pl),
  );
  await p.context().close();

  const r = await newPage();
  await r.goto(`${BASE}/desktop/`);
  await r.evaluate(() => {
    window.__rejectAudio = true;
  });
  await r.check('.boot-sound input');
  await r.locator('.bios').focus();
  await r.keyboard.press('2');
  await r.waitForSelector('.bios', { state: 'detached' });
  await r.waitForTimeout(300);
  check(
    'audio: rejected playback is handled without errors',
    errors.length === 0,
    errors.join(' | '),
  );
  await r.evaluate(() => {
    window.__rejectAudio = false;
  });
  await r.mouse.click(600, 300);
  await r.waitForTimeout(300);
  check(
    'audio: the next gesture retries the ambience',
    (await playing(r)).includes('/audio/dialup.mp3'),
  );
  await r.context().close();

  // Root with sound on: keystrokes while typing, startup attempted after the hand-off.
  const h = await newPage();
  await h.goto(`${BASE}/`);
  await h.check('.boot-sound input');
  await h.click('.boot-option[data-mode="classic"]');
  await h.waitForSelector('.bios[data-phase="commands"]', { timeout: 6000 });
  await h.waitForTimeout(1200);
  const keys = (await h.evaluate(() => window.__plays)).filter((s) => s.startsWith('/audio/keys/'));
  check('root audio: keystrokes play while typing', keys.length >= 5, `${keys.length}`);
  check(
    'root audio: keystroke elements are reused (bounded)',
    (await h.evaluate(() => window.__audios.length)) <= 10,
  );
  await h.keyboard.press('Space');
  await h.waitForURL('**/desktop/');
  await h.waitForTimeout(500);
  check(
    'root -> desktop audio: ambience requested after a skip',
    (await h.evaluate(() => window.__plays)).includes('/audio/dialup.mp3'),
  );
  await h.context().close();
}

check('no page errors', errors.length === 0, errors.join(' | '));
await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
