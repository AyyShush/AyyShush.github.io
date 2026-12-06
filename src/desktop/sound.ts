/**
 * Nostalgia OS sound: random keystrokes during the classic boot, the startup sound, then the
 * looping dial-up ambience. Nothing plays until the visitor has interacted with the page
 * (unlock() is only called from click and key handlers), the loop never runs twice, and a
 * rejected play() promise (autoplay policy, missing codec) is swallowed instead of throwing.
 */
import { load, save } from '../lib/storage';

export interface AudioLike {
  play(): Promise<void> | undefined;
  pause(): void;
  loop: boolean;
  volume: number;
  paused: boolean;
  currentTime: number;
  onended: ((ev: Event) => void) | null;
}
export type AudioFactory = (src: string) => AudioLike;

export const KEY_SOUNDS = Array.from({ length: 10 }, (_, i) => `/audio/keys/${i + 1}.mp3`);
export const STARTUP_SOUND = '/audio/startup.mp3';
export const AMBIENT_SOUND = '/audio/dialup.mp3';
const PREF = 'nos.sound';

export type SoundPhase = 'idle' | 'startup' | 'ambient';

export class Sound {
  enabled: boolean;
  unlocked = false;
  phase: SoundPhase = 'idle';
  private startup: AudioLike | null = null;
  private ambient: AudioLike | null = null;
  private listeners = new Set<() => void>();

  constructor(
    private make: AudioFactory = (src) => new Audio(src),
    private random: () => number = Math.random,
    enabled = load(PREF, ['on', 'off'], 'on') === 'on',
  ) {
    this.enabled = enabled;
  }

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private emit() {
    for (const fn of this.listeners) fn();
  }

  /** Call from a user gesture (click, key press, tap). */
  unlock() {
    this.unlocked = true;
  }

  private play(a: AudioLike) {
    try {
      a.play()?.catch(() => {});
    } catch {
      // Some browsers throw synchronously when media is unsupported.
    }
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    save(PREF, on ? 'on' : 'off');
    if (!on) {
      this.startup?.pause();
      this.ambient?.pause();
    } else if (this.phase === 'ambient') {
      this.startAmbient();
    }
    this.emit();
  }

  /** One random keystroke from the bank, as in the original loader. */
  key() {
    if (!this.enabled || !this.unlocked) return;
    const src = KEY_SOUNDS[Math.floor(this.random() * KEY_SOUNDS.length)];
    const a = this.make(src);
    a.volume = 0.6;
    this.play(a);
  }

  /** Startup sound, then the ambience once it ends. */
  startupThenAmbient() {
    if (!this.unlocked) return;
    this.phase = 'startup';
    if (!this.enabled) {
      this.phase = 'ambient';
      return;
    }
    this.startup ??= this.make(STARTUP_SOUND);
    this.startup.currentTime = 0;
    this.startup.onended = () => this.startAmbient();
    this.play(this.startup);
  }

  /** The looping dial-up ambience. Idempotent, so it never overlaps itself. */
  startAmbient() {
    this.phase = 'ambient';
    if (!this.enabled || !this.unlocked) return;
    this.ambient ??= this.make(AMBIENT_SOUND);
    this.ambient.loop = true;
    this.ambient.volume = 0.35;
    if (this.ambient.paused) this.play(this.ambient);
  }

  stop() {
    this.phase = 'idle';
    this.startup?.pause();
    this.ambient?.pause();
  }
}
