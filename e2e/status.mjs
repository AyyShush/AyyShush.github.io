// Status feed checks for the Desktop edition, against a production build made with a feed URL:
//   VITE_STATUS_URL=http://localhost:4173/status.json npm run build && npx vite preview --port 4173 & node e2e/status.mjs
// Every payload here is SYNTHETIC and served by the test itself; nothing is published.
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
  results.push(ok);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` (${detail})` : ''}`);
};
const browser = await chromium.launch();
const snapshot = (ageMs, extra = {}) => ({
  schemaVersion: 1,
  generatedAt: new Date(Date.now() - ageMs).toISOString(),
  services: [
    { id: 'observatory', state: 'operational', availability: null },
    { id: 'society', state: 'degraded', availability: null },
    { id: 'vicewave', state: 'unknown', availability: null },
    { id: 'secret-host', state: 'operational', availability: null },
  ],
  metrics: [
    {
      id: 'infra.cpu_avg',
      unit: 'percent',
      value: 12.5,
      windowSeconds: 3600,
      coverageSeconds: 3600,
    },
    { id: 'apps.bots_ready', unit: 'count', value: 3, windowSeconds: 300, coverageSeconds: 100 },
    { id: 'node.secret', unit: 'percent', value: 50, windowSeconds: 3600, coverageSeconds: 3600 },
  ],
  ...extra,
});

async function open(body, status = 200) {
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  let requests = 0;
  await p.route('**/status.json', (r) => {
    requests++;
    return r.fulfill({
      status,
      contentType: 'application/json',
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
  });
  await p.goto(`${BASE}/desktop/?boot=skip`);
  await p.waitForTimeout(600);
  return { p, requests: () => requests };
}

{
  const { p, requests } = await open(snapshot(30_000));
  const desk = await p.textContent('.desklet');
  check(
    'fresh feed: gadget shows each approved service state',
    /Observatory: Running/.test(desk) && /Society bots: Degraded/.test(desk),
    desk,
  );
  check('unknown ids from the feed are never shown', !desk.includes('secret'));
  await p.click('.desklet .linklike');
  await p.waitForSelector('.task-manager');
  const tm = await p.textContent('.task-manager');
  check(
    'Task Manager: same data, live feed, availability not measured',
    tm.includes('Feed: Live') && tm.includes('Degraded'),
  );
  await p.click('.task-manager [role="tab"]:has-text("Performance")');
  check(
    'Task Manager: no availability means Not measured',
    (await p.textContent('.task-manager .xp-tabpanel')).includes('Not measured'),
  );
  const perf = await p.textContent('.task-manager .xp-tabpanel');
  check(
    'Task Manager: approved aggregates shown, low coverage Unknown, unapproved dropped',
    perf.includes('Average CPU use, all servers') &&
      perf.includes('12.5%') &&
      /Discord bots ready\s*Unknown/.test(perf) &&
      !perf.includes('secret'),
    perf,
  );
  check(
    'one shared request for gadget and Task Manager',
    requests() === 1,
    `${requests()} requests`,
  );
  await p.close();
}
{
  const { p } = await open(snapshot(60 * 60_000));
  check(
    'old snapshot: marked out of date',
    (await p.textContent('.desklet')).includes('Out of date'),
  );
  await p.close();
}
{
  const { p } = await open('{"schemaVersion":1,"services":"nope"}');
  check(
    'malformed feed: everything Unknown, nothing invented',
    !(await p.textContent('.desklet')).includes('Running'),
  );
  await p.close();
}
{
  const { p } = await open('', 500);
  check('feed error: everything Unknown', (await p.textContent('.desklet')).includes('Unknown'));
  await p.close();
}
await browser.close();
const failed = results.filter((r) => !r).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
