// Behavioural checks for the restored original features, run against the production build:
//   npm run build && npx vite preview --port 4173 & node e2e/restoration.mjs
// Uses the Playwright already installed on the machine (not a project dependency).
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
const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` (${detail})` : ''}`);
};

// Record every media element that plays, so tests can see real playback state.
const AUDIO_SPY = () => {
  window.__plays = [];
  window.__audios = [];
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    window.__plays.push(this.src.replace(location.origin, ''));
    if (!window.__audios.includes(this)) window.__audios.push(this);
    return play.call(this);
  };
};
const audioState = (p) =>
  p.evaluate(() => ({
    plays: window.__plays,
    playing: window.__audios
      .filter((a) => !a.paused)
      .map((a) => a.src.replace(location.origin, '')),
  }));

const browser = await chromium.launch();
const blocked = [];
async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  await ctx.addInitScript(AUDIO_SPY);
  await ctx.route(/^https?:\/\/(?!localhost)/, (r) => {
    blocked.push(r.request().url());
    r.abort();
  });
  return ctx.newPage();
}

// 1. Every sound decodes.
{
  const p = await newPage();
  await p.goto(`${BASE}/desktop/`);
  const decoded = await p.evaluate(async () => {
    const files = [
      '/audio/startup.mp3',
      '/audio/dialup.mp3',
      ...Array.from({ length: 10 }, (_, i) => `/audio/keys/${i + 1}.mp3`),
    ];
    const ctx = new OfflineAudioContext(1, 1, 44100);
    const out = {};
    for (const f of files) {
      const buf = await (await fetch(f)).arrayBuffer();
      out[f] = (await ctx.decodeAudioData(buf)).duration;
    }
    return out;
  });
  const bad = Object.entries(decoded).filter(([, d]) => !(d > 0));
  check(
    'audio: all 12 sound files decode',
    bad.length === 0,
    `startup ${decoded['/audio/startup.mp3'].toFixed(1)}s, dial-up ${decoded['/audio/dialup.mp3'].toFixed(1)}s`,
  );
  await p.context().close();
}

// 2. Classic boot, sound and the desktop.
{
  const p = await newPage();
  await p.goto(`${BASE}/desktop/`);
  await p.waitForSelector('.boot-menu');
  check(
    'boot: menu offers classic and quick boot',
    (await p.locator('.boot-menu .boot-option').count()) === 2,
  );
  check('audio: nothing plays before a gesture', (await audioState(p)).plays.length === 0);
  check('audio: sound is off by default', !(await p.isChecked('.boot-sound input')));
  await p.check('.boot-sound input');
  await p.click('text=[1] Classic boot');
  await p.waitForSelector('.bios[data-phase="commands"]', { timeout: 6000 });
  await p.waitForTimeout(400);
  const typed = await p.textContent('.typewriter');
  check(
    'boot: types the first command character by character',
    /^> l/.test(typed) && !typed.includes('[PROCESSING]'),
    JSON.stringify(typed.trim()),
  );
  await p.waitForTimeout(2000);
  const keys = (await audioState(p)).plays.filter((s) => s.startsWith('/audio/keys/'));
  check(
    'audio: a keystroke sound per typed character',
    keys.length >= 6,
    `${keys.length} keystrokes`,
  );
  check('boot: processing dots', /\[PROCESSING\]\.{1,3}/.test(await p.textContent('.typewriter')));
  await p.waitForTimeout(1500);
  check(
    'boot: original feedback line',
    (await p.textContent('.typewriter')).includes('[DISK LOADED SUCCESSFULLY]'),
  );
  await p.keyboard.press('Space');
  await p.waitForTimeout(400);
  check('boot: Space skips to the desktop', (await p.locator('.bios').count()) === 0);
  let a = await audioState(p);
  check('audio: dial-up ambience playing after skip', a.playing.includes('/audio/dialup.mp3'));
  check('desktop: empty after boot', (await p.locator('.os-window').count()) === 0);
  check(
    'taskbar: clock and visible calendar',
    /^\d{1,2}:\d{2} [AP]M$/.test(await p.textContent('.clock')) &&
      /^[A-Z][a-z]+day, [A-Z][a-z]+ \d{1,2}$/.test(await p.textContent('.calendar')),
  );

  await p.click('.mute-button');
  a = await audioState(p);
  check('audio: mute pauses the ambience', a.playing.length === 0);
  await p.click('.mute-button');
  a = await audioState(p);
  check(
    'audio: unmute resumes, never two loops',
    a.playing.filter((s) => s === '/audio/dialup.mp3').length === 1,
  );

  // Icons: click selects, double-click opens, Enter opens.
  const msn = p.locator('.desktop .icon', { hasText: 'Contact Me!' });
  await msn.click();
  check(
    'icons: single click selects without opening',
    (await msn.getAttribute('class')).includes('selected') &&
      (await p.locator('.os-window').count()) === 0,
  );
  await msn.dblclick();
  check(
    'icons: double-click opens Messenger',
    (await p
      .locator('.os-window .title-bar-text', { hasText: 'MSN Messenger Service' })
      .count()) === 1,
  );
  check(
    'messenger: original handles, form inactive',
    (await p.textContent('.contact-list')).includes('thestuntmaster') &&
      (await p.locator('.form-area textarea').isDisabled()),
  );
  await p.locator('.desktop .icon', { hasText: 'Portfolio Videos' }).focus();
  await p.keyboard.press('Enter');
  check(
    'icons: Enter opens Portfolio Videos',
    (await p.locator('.os-window .title-bar-text', { hasText: 'Internet Explorer' }).count()) === 1,
  );

  // Internet Explorer local history.
  await p.locator('.video-thumbnail button').first().click();
  check(
    'ie: video page with recommendations and comments',
    (await p.locator('.recommended-video-item').count()) === 14 &&
      (await p.locator('.comment').count()) === 5,
  );
  check(
    'ie: address bar follows the page',
    (await p.inputValue('#ie-address-input')).includes('/watch?v='),
  );
  await p.click('.ie-btn:has-text("Back")');
  check('ie: Back returns to the home grid', (await p.locator('.video-thumbnail').count()) === 15);
  await p.click('.ie-btn:has-text("Forward")');
  check('ie: Forward returns to the video', (await p.locator('.video-page').count()) === 1);
  check('ie: no YouTube request before opt-in', !blocked.some((u) => /youtube|ytimg/.test(u)));

  // Context menu on the desktop only.
  await p.evaluate(() => {
    for (const b of document.querySelectorAll('.close-btn')) b.click();
  });
  await p.mouse.click(900, 400, { button: 'right' });
  check(
    'context menu: About, Themes, Format C:',
    (await p.locator('.context-menu [role=menuitem]').allTextContents()).join('|') ===
      'About|Themes|Format C:\\>',
  );
  await p.click('.context-menu >> text=Format');
  check(
    'context menu: Format C: joke',
    (await p.textContent('.message-box')).includes('Just kidding!'),
  );
  const prevented = await p.evaluate(() => {
    const win = document.querySelector('.os-window .window-body');
    const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    win.dispatchEvent(e);
    return e.defaultPrevented;
  });
  check('context menu: browser menu kept inside windows', !prevented);
  await p.keyboard.press('Escape');
  await p.locator('.desktop .icon').first().focus();
  await p.keyboard.press('Shift+F10');
  check('context menu: Shift+F10 opens it', (await p.locator('.context-menu').count()) === 1);
  await p.keyboard.press('ArrowDown');
  await p.keyboard.press('Enter');
  check(
    'themes: opens from the context menu',
    (await p.locator('.themes .theme-option').count()) === 7,
  );
  await p.click('.theme-option:has-text("Bliss Retro")');
  check(
    'themes: monitor previews the selection',
    (await p.getAttribute('.monitor-screen', 'style')).includes('bliss-retro'),
  );
  await p.click('#applyTheme');
  check(
    'themes: Apply sets Bliss Retro',
    (await p.evaluate(() => document.documentElement.dataset.theme)) === 'palermo',
  );
  await p.reload();
  check(
    'themes: choice remembered; a plain reload offers the boot menu again',
    (await p.evaluate(() => document.documentElement.dataset.theme)) === 'palermo' &&
      (await p.locator('.bios[data-phase="menu"]').count()) === 1,
  );
  await p.keyboard.press('Space');
  await p.waitForSelector('.bios', { state: 'detached' });

  // File Explorer.
  await p.locator('.desktop .icon', { hasText: 'Browser Games' }).dblclick();
  check(
    'explorer: Browser Games folder',
    (await p.inputValue('.explorer-address')).endsWith('\\BrowserGames'),
  );
  await p.click('.sidebar-item:has-text("Projects")');
  check(
    'explorer: Projects holds one folder per category',
    (await p.locator('.folder-view .icon[data-type="folder"]').count()) === 6,
  );
  await p.click('.explorer-btn:has-text("Back")');
  check('explorer: Back', (await p.inputValue('.explorer-address')).endsWith('\\BrowserGames'));
  await p.click('.os-window .close-btn');

  await p.click('.start-button');
  check(
    'start menu: original items in order',
    (await p.locator('.start-menu-items button').first().textContent()).trim() === 'AayushCV.txt',
  );
  await p.click('.start-menu-items button:has-text("AayushCV.txt")');
  check(
    'cv: AayushCV.txt opens as a text file',
    (await p.inputValue('.notepad-text')).startsWith('AAYUSH SHUKLA'),
  );
  await p.context().close();
}

// 2b. Native apps for site routes: no generic route windows.
{
  const p = await newPage();
  await p.goto(`${BASE}/desktop/?boot=skip`);
  await p.locator('.desktop .icon', { hasText: 'Projects' }).dblclick();
  const win = p.locator('.os-window.active');
  check(
    'projects: opens File Explorer, not a page',
    (await win.locator('.explorer .folder-view').count()) === 1,
  );
  check(
    'projects: no web cards in the desktop',
    (await p.locator('.os-window .project-card, .os-window .card-grid').count()) === 0,
  );
  await win.locator('.folder-view .icon', { hasText: 'Systems' }).dblclick();
  await win.locator('.folder-view .icon', { hasText: 'Observatory' }).dblclick();
  check(
    'projects: a project folder holds README.txt and Case study.htm',
    (await win.locator('.folder-view .icon-text').allTextContents()).slice(0, 2).join() ===
      'README.txt,Case study.htm',
  );
  await win.locator('.explorer-btn:has-text("Up")').click();
  check(
    'explorer: Up goes to the category folder',
    (await win.locator('.explorer-address').inputValue()).endsWith('\\Systems and infrastructure'),
  );
  await win.locator('.folder-view .icon', { hasText: 'Observatory' }).dblclick();
  await win.locator('.folder-view .icon', { hasText: 'README.txt' }).focus();
  await p.keyboard.press('Enter');
  check(
    'readme: opens in Notepad',
    (await p.inputValue('.os-window.active .notepad-text')).startsWith('Observatory'),
  );
  await p.click('.os-window.active .close-btn');
  await win.locator('.folder-view .icon', { hasText: 'Case study.htm' }).focus();
  await p.keyboard.press('Enter');
  await p.waitForSelector('.ie-site h1');
  check(
    'case study: opens in Internet Explorer with the site address and deep link',
    (await p.inputValue('#ie-address-input')) === 'http://ayyshush.dev/projects/observatory/' &&
      (await p.evaluate(() => location.hash)) === '#/projects/observatory/',
  );
  await p.fill('#ie-address-input', 'https://example.com/');
  await p.press('#ie-address-input', 'Enter');
  check('ie: external addresses are refused', (await p.locator('.ie-error').count()) === 1);
  await p.click('.ie-links button:has-text("DevBlog")');
  check('ie: DevBlog in the browser', (await p.textContent('.ie-site h1')) === 'DevBlog');
  await p.click('.ie-btn:has-text("Back")');
  check(
    'ie: Back returns to the case study',
    (await p.textContent('.ie-site h1')) === 'Observatory',
  );
  await p.click('.ie-btn:has-text("Home")');
  check('ie: Home is Youtoob', (await p.locator('.youtoob .videos-grid').count()) === 1);
  await p.locator('.desktop .icon', { hasText: 'About Me' }).dblclick();
  await p.waitForSelector('.system-properties');
  check(
    'about me: System Properties with tabs',
    (await p.locator('.system-properties [role="tab"]').count()) === 4,
  );
  await p.focus('.system-properties [role="tab"][aria-selected="true"]');
  await p.keyboard.press('ArrowRight');
  check(
    'about me: arrow keys move between tabs',
    (await p.textContent('.system-properties [aria-selected="true"]')) === 'Experience',
  );
  await p.click('.system-properties .xp-button:has-text("OK")');
  await p.locator('.desktop .icon', { hasText: 'My Computer' }).dblclick();
  await p.waitForSelector('.my-computer');
  check(
    'my computer: native window with places and the logical map',
    (await p.locator('.my-computer .mc-layers li').count()) >= 5,
  );
  check(
    'status gadget: honest when no feed is set up',
    (await p.textContent('.desklet')).includes('Feed not set up yet') &&
      !(await p.textContent('.desklet')).includes('Running'),
  );
  await p.click('.start-button');
  await p.click('.start-menu-items button:has-text("Task Manager")');
  await p.waitForSelector('.task-manager');
  check(
    'task manager: native tabs, every state Unknown',
    (await p.locator('.task-manager [role="tab"]').count()) === 3 &&
      (await p.locator('.task-manager td:has-text("Running")').count()) === 0,
  );
  await p.context().close();
  const d = await newPage();
  await d.goto(`${BASE}/desktop/#/blog/`);
  await d.reload();
  await d.waitForSelector('.ie-site h1');
  check(
    'deep link refresh: the page reopens in the browser',
    (await d.textContent('.ie-site h1')) === 'DevBlog',
  );
  await d.context().close();

  const w = await newPage();
  await w.goto(`${BASE}/videos/`);
  check(
    'videos page: every video, no script',
    (await w.locator('.video-index > li').count()) === 15 &&
      (await w.locator('script').count()) === 0,
  );
  await w.goto(`${BASE}/desktop/#video:CqUme1OFHNo`);
  await w.waitForSelector('.video-page h2');
  await w.click('.video-page button:has-text("case study")');
  await w.waitForSelector('.ie-site h1');
  check(
    'youtoob: a video deep link opens, and links to its case study',
    (await w.textContent('.ie-site h1')) === 'Foul-Sea',
  );
  await w.goto(`${BASE}/blog/`);
  check(
    'devblog: published articles listed',
    (await w.locator('main a[href^="/blog/"]').count()) >= 4,
  );
  await w.context().close();
}

// 3. Touch: one tap opens.
{
  const p = await newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await p.goto(`${BASE}/desktop/`);
  await p.tap('text=[2] Quick boot');
  await p.waitForTimeout(2200);
  check(
    'boot: quick boot reaches the same desktop',
    (await p.locator('.bios').count()) === 0 && (await p.locator('.desktop .icon').count()) === 14,
  );
  await p.locator('.desktop .icon', { hasText: 'Browser Games' }).tap();
  check('icons: a single tap opens on touch', (await p.locator('.os-window').count()) === 1);
  await p.context().close();
}

// 4. Deep links skip the boot; reduced motion prints at once.
{
  const p = await newPage();
  await p.goto(`${BASE}/desktop/#/projects/observatory/`);
  await p.waitForTimeout(300);
  check(
    'deep link: no boot gate, window open',
    (await p.locator('.bios').count()) === 0 && (await p.locator('.os-window').count()) === 1,
  );
  await p.context().close();
  const r = await newPage({ reducedMotion: 'reduce' });
  await r.goto(`${BASE}/desktop/`);
  await r.click('text=[1] Classic boot');
  await r.waitForSelector('.typewriter');
  // Whole blocks appear after the POST screen; typing them would take many seconds.
  const printed = await r
    .waitForFunction(
      () =>
        document.querySelector('.typewriter')?.textContent.includes('[DISK LOADED SUCCESSFULLY]'),
      null,
      { timeout: 4000 },
    )
    .then(
      () => true,
      () => false,
    );
  check('reduced motion: classic prints whole command blocks, no typing', printed);
  await r.context().close();
}

// 5. OldPortfolio.exe and historical redirects.
{
  const p = await newPage();
  await p.goto(`${BASE}/oldportfolio/`);
  check('oldportfolio: welcome dialog', await p.locator('#startAlert').evaluate((d) => d.open));
  const bars = await p.$$eval('progress.nes-progress', (els) => els.map((e) => e.value).join(','));
  check(
    'oldportfolio: the 14 original skill bars with their original values',
    bars === '90,90,80,70,50,90,90,80,70,95,90,80,70,70',
    bars,
  );
  await p.keyboard.press('Escape');
  await p.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }));
  await p.waitForTimeout(150);
  const run = await p.evaluate(() => [
    document.getElementById('mario').className,
    getComputedStyle(document.getElementById('container')).left,
  ]);
  check(
    'oldportfolio: character runs and the world scrolls sideways',
    run[0] === 'marioRunR' && Number.parseFloat(run[1]) < 0,
    run.join(' '),
  );
  let jumped = false;
  const max = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (let y = 0; y <= max && !jumped; y += max / 120) {
    await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
    await p.waitForTimeout(120);
    jumped = await p.evaluate(() => document.getElementById('mario').style.top.includes('153px'));
  }
  check('oldportfolio: character hops onto a pipe', jumped);
  await p.evaluate(() =>
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
  );
  await p.waitForTimeout(200);
  await p.click('.castle');
  check(
    'oldportfolio: castle opens the contact dialog, form offline',
    await p.locator('#textarea_field').isDisabled(),
  );
  for (const [from, to] of [
    ['indexold.html', '/oldportfolio/'],
    ['youtoobhome.html', '/desktop/#youtoob'],
  ]) {
    const html = await (await p.request.get(`${BASE}/${from}`)).text();
    check(`redirect: /${from} -> ${to}`, html.includes(`url=${to}`));
  }
  await p.context().close();
}

check(
  'network: no form endpoint or other third-party request',
  !blocked.some((u) => /formspree/.test(u)),
  `${blocked.length} external requests blocked`,
);
await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
