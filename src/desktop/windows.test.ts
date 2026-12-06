import { describe, expect, it } from 'vitest';
import { windowIdForPath } from './apps';
import { clamp, initialState, reducer, TASKBAR_H, topWindow, type WmState } from './windows';

const vp = { width: 1280, height: 800 };
const spec = (id: string) => ({ id, title: id, icon: '/i.png' });
const openAll = (...ids: string[]) =>
  ids.reduce<WmState>((s, id) => reducer(s, { type: 'open', spec: spec(id) }), initialState(vp));

describe('window manager', () => {
  it('opens windows on top and re-focuses instead of duplicating', () => {
    let s = openAll('a', 'b');
    expect(topWindow(s)?.id).toBe('b');
    s = reducer(s, { type: 'open', spec: spec('a') });
    expect(s.windows).toHaveLength(2);
    expect(topWindow(s)?.id).toBe('a');
  });

  it('minimises, restores via focus, and closes', () => {
    let s = openAll('a', 'b');
    s = reducer(s, { type: 'minimise', id: 'b' });
    expect(topWindow(s)?.id).toBe('a');
    s = reducer(s, { type: 'focus', id: 'b' });
    expect(s.windows.find((w) => w.id === 'b')?.minimised).toBe(false);
    expect(topWindow(s)?.id).toBe('b');
    s = reducer(s, { type: 'close', id: 'b' });
    expect(s.windows.map((w) => w.id)).toEqual(['a']);
  });

  it('toggles maximise', () => {
    let s = openAll('a');
    s = reducer(s, { type: 'toggleMaximise', id: 'a' });
    expect(s.windows[0].maximised).toBe(true);
    s = reducer(s, { type: 'toggleMaximise', id: 'a' });
    expect(s.windows[0].maximised).toBe(false);
  });

  it('keeps dragged windows reachable', () => {
    let s = openAll('a');
    s = reducer(s, { type: 'move', id: 'a', x: 5000, y: -300 });
    const w = s.windows[0];
    expect(w.x).toBeLessThanOrEqual(vp.width - 80);
    expect(w.y).toBe(0);
  });

  it('re-clamps when the viewport shrinks', () => {
    let s = openAll('a');
    s = reducer(s, { type: 'move', id: 'a', x: 1100, y: 600 });
    s = reducer(s, { type: 'viewport', viewport: { width: 400, height: 700 } });
    const w = s.windows[0];
    expect(w.w).toBeLessThanOrEqual(400);
    expect(w.x).toBeLessThanOrEqual(400 - 80);
    expect(w.y + 32).toBeLessThanOrEqual(700 - TASKBAR_H);
  });

  it('enforces a minimum size', () => {
    const w = clamp(
      { ...spec('a'), x: 0, y: 0, w: 10, h: 10, z: 1, minimised: false, maximised: false },
      vp,
    );
    expect(w.w).toBeGreaterThanOrEqual(280);
    expect(w.h).toBeGreaterThanOrEqual(180);
  });
});

describe('windowIdForPath', () => {
  it('maps Web edition paths to desktop windows', () => {
    expect(windowIdForPath('/about/')).toBe('/about/');
    expect(windowIdForPath('/projects/observatory/')).toBe('/projects/observatory/');
    expect(windowIdForPath('/infrastructure')).toBe('/infrastructure/');
    expect(windowIdForPath('/projects/does-not-exist/')).toBeNull();
    expect(windowIdForPath('/')).toBeNull();
    expect(windowIdForPath('')).toBeNull();
  });
});
