import { describe, expect, it } from 'vitest';
import { routes } from '../app/routes';
import { projects } from '../content';
import {
  EXTRA_ICONS,
  ORIGINAL_ICONS,
  resolveWindow,
  routeTarget,
  START_ITEMS,
  windowIdForPath,
} from './apps';
import { parseAddress, simulatedStats } from './apps/InternetExplorer';
import { cvText } from './apps/Notepad';
import { FOLDERS, parentOf } from './fs';
import { THEMES } from './prefs';

describe('original desktop', () => {
  it('keeps the original icons, labels and order', () => {
    expect(ORIGINAL_ICONS.map((i) => i.label)).toEqual([
      'Contact Me!',
      'Portfolio Videos',
      'Itch.io',
      'AayushCV.txt',
      'Instable.exe',
      'Escape.exe',
      'OldPortfolio.exe',
      'Browser Games',
    ]);
    expect(START_ITEMS.map((i) => i.label)).toEqual([
      'AayushCV.txt',
      'Contact Me',
      'Portfolio Videos',
      'Itch.io',
      'Instable.exe',
      'Escape.exe',
      'OldPortfolio.exe',
      'Browser Games',
    ]);
  });

  it('keeps the original shortcut targets', () => {
    const href = (label: string) => {
      const l = ORIGINAL_ICONS.find((i) => i.label === label)?.launch;
      return l?.kind === 'link' ? l.href : l?.id;
    };
    expect(href('Itch.io')).toBe('https://ayyshush.itch.io/');
    expect(href('Instable.exe')).toBe('https://ayyshush.itch.io/instable');
    expect(href('Escape.exe')).toBe('https://ayyshush.itch.io/escape');
    expect(href('OldPortfolio.exe')).toBe('/oldportfolio/');
    expect(href('Browser Games')).toBe('explorer');
  });

  it('opens every icon to a real window or link', () => {
    for (const l of [...ORIGINAL_ICONS, ...EXTRA_ICONS])
      if (l.launch.kind === 'window') {
        const t = routeTarget(l.launch.id);
        expect(t && resolveWindow(t.window), l.label).toBeTruthy();
      }
  });

  it('has the seven original themes in the original order and mapping', () => {
    expect(THEMES.map((t) => [t.label, t.id])).toEqual([
      ['Bliss', 'martini'],
      ['Radiance', 'poolside'],
      ['Crescent', 'poolsuite'],
      ['Follow', 'pacific'],
      ['Tulips', 'tripoli'],
      ['Moon Flower', 'default'],
      ['Bliss Retro', 'palermo'],
    ]);
  });

  it('resolves desktop deep links and old Youtoob links', () => {
    expect(routeTarget('youtoob')).toEqual({ window: 'ie', page: { kind: 'home' } });
    expect(routeTarget('/desktop/#youtoob')).toEqual({ window: 'ie', page: { kind: 'home' } });
    expect(routeTarget('video:CqUme1OFHNo')).toEqual({
      window: 'ie',
      page: { kind: 'video', id: 'CqUme1OFHNo' },
    });
    expect(routeTarget('video:nope')).toBeNull();
    expect(windowIdForPath('messenger')).toBe('messenger');
    expect(windowIdForPath('/')).toBeNull();
  });
});

describe('native apps for site routes (no generic route windows)', () => {
  it('maps each route to its own app', () => {
    expect(routeTarget('/projects/')).toEqual({ window: '/projects/' });
    expect(resolveWindow('/projects/')?.title).toBe('Projects');
    expect(resolveWindow('/about/')?.title).toMatch(/^System Properties/);
    expect(resolveWindow('/infrastructure/')?.title).toBe('My Computer');
    expect(routeTarget('/projects/observatory/')).toEqual({
      window: 'ie',
      page: { kind: 'route', path: '/projects/observatory/' },
    });
    expect(routeTarget('/blog/')?.window).toBe('ie');
    expect(routeTarget('/contact/')?.window).toBe('ie');
    expect(routeTarget('/projects/nope/')).toBeNull();
  });

  it('gives every public route a native target', () => {
    for (const r of routes.filter((r) => r.path !== '/'))
      expect(resolveWindow(routeTarget(r.path)?.window ?? ''), r.path).toBeTruthy();
  });

  it('has one folder per project, led by its single case study, under its category', () => {
    for (const p of projects) {
      const f = FOLDERS[`project:${p.slug}`];
      expect(f.items[0].label).toBe('Case study.htm');
      expect(f.items.filter((i) => i.label === 'Case study.htm')).toHaveLength(1);
      expect(parentOf(f.id)).toBe(`category:${p.category}`);
    }
    // Each project folder appears once in the tree.
    const refs = Object.values(FOLDERS).flatMap((f) => f.items.map((i) => i.folder));
    for (const p of projects)
      expect(
        refs.filter((r) => r === `project:${p.slug}`),
        p.slug,
      ).toHaveLength(1);
    expect(parentOf('category:games')).toBe('Projects');
  });

  it('opens every file in every folder', () => {
    for (const f of Object.values(FOLDERS))
      for (const it of f.items) {
        if (it.type === 'folder') expect(FOLDERS[it.folder ?? ''], it.label).toBeTruthy();
        else if (it.open) expect(routeTarget(it.open), `${f.id}/${it.label}`).toBeTruthy();
        else expect(it.href, it.label).toMatch(/^https:\/\//);
      }
  });

  it('keeps the original Browser Games folder', () => {
    expect(FOLDERS.BrowserGames.items.slice(0, 3).map((i) => i.label)).toEqual([
      'Instable.exe',
      'Escape.exe',
      'Itch.io',
    ]);
  });

  it('only accepts allowlisted addresses in Internet Explorer', () => {
    expect(parseAddress('http://ayyshush.dev/projects/observatory/')).toEqual({
      kind: 'route',
      path: '/projects/observatory/',
    });
    expect(parseAddress('ayyshush.dev/blog')).toEqual({ kind: 'route', path: '/blog/' });
    expect(parseAddress('www.youtoob.com')).toEqual({ kind: 'home' });
    expect(parseAddress('https://evil.example/')).toBeNull();
    expect(parseAddress('javascript:alert(1)')).toBeNull();
    expect(parseAddress('/desktop/')).toBeNull();
  });
});

describe('apps', () => {
  it('Youtoob stats are stable and in the original ranges', () => {
    const a = simulatedStats('CqUme1OFHNo');
    expect(simulatedStats('CqUme1OFHNo')).toEqual(a);
    const views = Number(a.views.replace(/,/g, ''));
    expect(views).toBeGreaterThanOrEqual(5000);
    expect(views).toBeLessThanOrEqual(15000);
    const year = Number(a.date.slice(-4));
    expect(year).toBeGreaterThanOrEqual(2006);
    expect(year).toBeLessThanOrEqual(2013);
  });

  it('AayushCV.txt contains no email address or phone number', () => {
    const text = cvText();
    expect(text).toContain('AAYUSH SHUKLA');
    expect(text).toContain('EDUCATION');
    expect(text).toContain('Goldsmiths');
    expect(text).not.toMatch(/@[a-z0-9-]+\.[a-z]/i);
    expect(text).not.toMatch(/\+?\d[\d ]{9,}/);
  });
});
