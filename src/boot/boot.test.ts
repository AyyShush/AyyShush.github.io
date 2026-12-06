import { describe, expect, it } from 'vitest';
import { BOOT_COMMANDS, BOOT_TRANSCRIPT } from './bootScript';
import { consumeHandoff, desktopEntry, writeHandoff } from './handoff';
import { applyStep, type BootRun, bootRun, MENU_VIEW, PHASE_ORDER, POST_LINES } from './machine';
import { type AudioLike, Sound } from './sound';

const phases = (r: BootRun) => r.steps.flatMap((s) => (s.kind === 'phase' ? [s.phase] : []));
const final = (r: BootRun) => [...r.steps].sort((a, b) => a.at - b.at).reduce(applyStep, MENU_VIEW);
const keys = (r: BootRun) => r.steps.filter((s) => s.kind === 'text' && s.key).length;
const fixed = () => 0.5;

describe('boot state machine', () => {
  for (const mode of ['classic', 'quick'] as const)
    for (const reducedMotion of [false, true])
      it(`${mode}${reducedMotion ? ' (reduced motion)' : ''} runs post, commands, splash, done in order`, () => {
        const r = bootRun(mode, { reducedMotion, random: fixed });
        expect(phases(r)).toEqual(PHASE_ORDER);
        const at = (p: string) =>
          r.steps.find((s) => s.kind === 'phase' && s.phase === p)?.at ?? Number.NaN;
        expect(at('post')).toBe(0);
        expect(at('post') <= at('commands') && at('commands') < at('splash')).toBe(true);
        expect(at('splash') < at('done') && at('done') === r.end).toBe(true);
        // Every mode ends on the same screen: the full POST and the original transcript.
        const v = final(r);
        expect(v.post).toEqual([...POST_LINES]);
        expect(v.text).toBe(BOOT_TRANSCRIPT);
      });

  it('classic types the original sequence character by character after the POST', () => {
    const r = bootRun('classic', { random: fixed });
    expect(keys(r)).toBe(BOOT_COMMANDS.map((c) => c.command).join('').length);
    expect(r.end).toBeGreaterThan(20_000);
    // The memory counter climbs, replacing its own line.
    expect(r.steps.filter((s) => s.kind === 'post' && s.replace).length).toBeGreaterThan(5);
  });

  it('quick is visibly different: no typing, no counter, about 2 s', () => {
    const r = bootRun('quick', { random: fixed });
    expect(keys(r)).toBe(0);
    expect(r.steps.some((s) => s.kind === 'post' && s.replace)).toBe(false);
    expect(r.end).toBeLessThanOrEqual(3000);
    expect(r.end * 5).toBeLessThan(bootRun('classic', { random: fixed }).end);
  });

  it('reduced motion keeps the modes distinct without typing', () => {
    const c = bootRun('classic', { reducedMotion: true });
    const q = bootRun('quick', { reducedMotion: true });
    expect(keys(c)).toBe(0);
    expect(c.steps.filter((s) => s.kind === 'text')).toHaveLength(BOOT_COMMANDS.length);
    expect(q.steps.filter((s) => s.kind === 'text')).toHaveLength(1);
    expect(c.end).toBeGreaterThan(q.end);
  });

  it('is deterministic for a given random source', () => {
    expect(bootRun('classic', { random: fixed })).toEqual(bootRun('classic', { random: fixed }));
  });
});

describe('desktop entry', () => {
  it('offers the menu on every plain visit, including repeat visits', () => {
    expect(desktopEntry('', false, null)).toEqual({ kind: 'menu' });
    expect(desktopEntry('?boot=bogus', false, null)).toEqual({ kind: 'menu' });
  });
  it('starts an explicitly chosen mode', () => {
    expect(desktopEntry('?boot=quick', false, null)).toEqual({ kind: 'run', mode: 'quick' });
    expect(desktopEntry('?boot=classic', true, null)).toEqual({ kind: 'run', mode: 'classic' });
  });
  it('skips the boot for deep links, ?boot=skip and a root hand-off', () => {
    expect(desktopEntry('', true, null)).toEqual({ kind: 'desktop', handoff: null });
    expect(desktopEntry('?boot=skip', false, null)).toEqual({ kind: 'desktop', handoff: null });
    expect(desktopEntry('', false, 'done')).toEqual({ kind: 'desktop', handoff: 'done' });
  });
  it('uses the hand-off token once, and only while fresh', () => {
    const mem = new Map<string, string>();
    globalThis.sessionStorage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => mem.set(k, v),
      removeItem: (k: string) => mem.delete(k),
    } as unknown as Storage;
    writeHandoff('done', 1000);
    expect(consumeHandoff(2000)).toBe('done');
    expect(consumeHandoff(2000)).toBeNull();
    writeHandoff('skip', 1000);
    expect(consumeHandoff(60_000)).toBeNull();
  });
});

class FakeAudio implements AudioLike {
  static made: FakeAudio[] = [];
  loop = false;
  volume = 1;
  paused = true;
  currentTime = 0;
  onended: ((ev: Event) => void) | null = null;
  constructor(
    public src: string,
    public reject: { value: boolean },
  ) {
    FakeAudio.made.push(this);
  }
  play() {
    if (this.reject.value) return Promise.reject(new Error('NotAllowedError'));
    this.paused = false;
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
}

describe('sound lifecycle', () => {
  const make = (reject = { value: false }, enabled?: boolean) => {
    FakeAudio.made = [];
    return new Sound(
      (src) => new FakeAudio(src, reject),
      () => 0,
      enabled,
    );
  };

  it('is silent by default', () => {
    expect(make().enabled).toBe(false);
  });

  it('reuses keystroke elements instead of piling up instances', () => {
    const s = make(undefined, true);
    s.unlock();
    for (let i = 0; i < 50; i++) s.key();
    expect(FakeAudio.made).toHaveLength(1);
  });

  it('retries the ambience on the next gesture after the browser refuses playback', async () => {
    const reject = { value: true };
    const s = make(reject, true);
    s.unlock();
    s.startAmbient();
    await Promise.resolve();
    await Promise.resolve();
    expect(s.blocked).toBe(true);
    reject.value = false;
    s.unlock();
    expect(FakeAudio.made.filter((a) => !a.paused).map((a) => a.src)).toEqual([
      '/audio/dialup.mp3',
    ]);
  });

  it('stop() detaches the startup handler so no stale ambience starts later', () => {
    const s = make(undefined, true);
    s.unlock();
    s.startupThenAmbient();
    const [startup] = FakeAudio.made;
    const ended = startup.onended;
    s.stop();
    expect(startup.onended).toBeNull();
    ended?.(new Event('ended'));
    expect(FakeAudio.made).toHaveLength(1);
  });

  it('mute pauses everything and unmute resumes the ambience', () => {
    const s = make(undefined, true);
    s.unlock();
    s.startAmbient();
    s.setEnabled(false);
    expect(FakeAudio.made.every((a) => a.paused)).toBe(true);
    s.setEnabled(true);
    expect(FakeAudio.made[0].paused).toBe(false);
  });
});
