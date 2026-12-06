import { describe, expect, it } from 'vitest';
import { EXTRA_ICONS, ORIGINAL_ICONS, resolveWindow, START_ITEMS, windowIdForPath } from './apps';
import { simulatedStats } from './apps/InternetExplorer';
import { cvText } from './apps/Notepad';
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
      if (l.launch.kind === 'window') expect(resolveWindow(l.launch.id), l.label).not.toBeNull();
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
    expect(windowIdForPath('youtoob')).toBe('ie');
    expect(windowIdForPath('messenger')).toBe('messenger');
    expect(windowIdForPath('/projects/observatory/')).toBe('/projects/observatory/');
    expect(windowIdForPath('/')).toBeNull();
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
    expect(text).not.toMatch(/@[a-z0-9-]+\.[a-z]/i);
    expect(text).not.toMatch(/\+?\d[\d ]{9,}/);
  });
});
