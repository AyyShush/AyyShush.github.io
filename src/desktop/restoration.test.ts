import { describe, expect, it, vi } from 'vitest';
import { BOOT_COMMANDS, BOOT_TRANSCRIPT, bootTimeline, CHAR_MS, DOT_MS } from '../boot/bootScript';
import { type AudioLike, KEY_SOUNDS, Sound } from '../boot/sound';

describe('classic boot timeline (original js/loader.js)', () => {
  const { steps, end } = bootTimeline(() => 0.5);

  it('types every original command character by character at 100 ms', () => {
    const typed = steps
      .filter((s) => s.key)
      .map((s) => s.text)
      .join('');
    expect(typed).toBe(BOOT_COMMANDS.map((c) => c.command).join(''));
    const first = steps
      .filter((s) => s.key)
      .slice(0, 3)
      .map((s) => s.at);
    expect(first).toEqual([CHAR_MS, 2 * CHAR_MS, 3 * CHAR_MS]);
  });

  it('shows [PROCESSING] with three dots 500 ms apart, then the feedback', () => {
    const i = steps.findIndex((s) => s.text === '\n[PROCESSING]');
    expect(steps.slice(i + 1, i + 4).map((s) => s.text)).toEqual(['.', '.', '.']);
    expect(steps[i + 2].at - steps[i + 1].at).toBe(DOT_MS);
    expect(steps[i + 4].text).toBe('\n[DISK LOADED SUCCESSFULLY]\n');
    expect(steps[i + 4].at - steps[i + 3].at).toBe(DOT_MS + 500);
  });

  it('keeps the full original cadence (no time cap)', () => {
    // 69 characters, four commands: about 20 s with mid-range random pauses.
    expect(end).toBeGreaterThan(18_000);
    expect(bootTimeline(() => 0).end).toBeLessThan(bootTimeline(() => 0.999).end);
  });

  it('quick boot prints the same transcript', () => {
    for (const c of BOOT_COMMANDS) {
      expect(BOOT_TRANSCRIPT).toContain(c.command);
      expect(BOOT_TRANSCRIPT).toContain(c.feedback);
    }
  });
});

class FakeAudio implements AudioLike {
  static made: FakeAudio[] = [];
  loop = false;
  volume = 1;
  paused = true;
  currentTime = 0;
  onended: ((ev: Event) => void) | null = null;
  plays = 0;
  constructor(
    public src: string,
    private reject = false,
  ) {
    FakeAudio.made.push(this);
  }
  play() {
    this.plays++;
    if (this.reject) return Promise.reject(new Error('NotAllowedError'));
    this.paused = false;
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
}

const make = (reject = false) => {
  FakeAudio.made = [];
  return new Sound(
    (src) => new FakeAudio(src, reject),
    () => 0.35,
    true,
  );
};

describe('sound', () => {
  it('plays nothing before a user gesture', () => {
    const s = make();
    s.key();
    s.startupThenAmbient();
    s.startAmbient();
    expect(FakeAudio.made).toHaveLength(0);
  });

  it('picks keystrokes from the first ten files of the original bank', () => {
    const s = make();
    s.unlock();
    s.key();
    expect(KEY_SOUNDS).toHaveLength(10);
    expect(FakeAudio.made[0].src).toBe('/audio/keys/4.mp3');
  });

  it('plays the startup sound, then loops the ambience once it ends', () => {
    const s = make();
    s.unlock();
    s.startupThenAmbient();
    const [startup] = FakeAudio.made;
    expect(startup.src).toBe('/audio/startup.mp3');
    startup.onended?.(new Event('ended'));
    const ambient = FakeAudio.made[1];
    expect(ambient.src).toBe('/audio/dialup.mp3');
    expect(ambient.loop).toBe(true);
    expect(ambient.paused).toBe(false);
  });

  it('never starts a second ambience loop', () => {
    const s = make();
    s.unlock();
    s.startAmbient();
    s.startAmbient();
    s.startAmbient();
    expect(FakeAudio.made).toHaveLength(1);
    expect(FakeAudio.made[0].plays).toBe(1);
  });

  it('mutes and resumes the ambience, and remembers the preference', () => {
    const s = make();
    const listener = vi.fn();
    s.subscribe(listener);
    s.unlock();
    s.startAmbient();
    s.setEnabled(false);
    expect(FakeAudio.made[0].paused).toBe(true);
    s.key();
    expect(FakeAudio.made).toHaveLength(1);
    s.setEnabled(true);
    expect(FakeAudio.made[0].paused).toBe(false);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('swallows rejected play() promises', async () => {
    const s = make(true);
    s.unlock();
    expect(() => s.startAmbient()).not.toThrow();
    await Promise.resolve();
  });

  it('stops everything on cleanup', () => {
    const s = make();
    s.unlock();
    s.startAmbient();
    s.stop();
    expect(FakeAudio.made[0].paused).toBe(true);
    expect(s.phase).toBe('idle');
  });
});
