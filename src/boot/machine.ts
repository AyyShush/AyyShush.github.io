/**
 * The shared boot state machine, used by the root page, a plain /desktop/ visit and Restart.
 * A run is a pure, deterministic timeline: menu -> post -> commands -> splash -> done.
 *
 * Classic: a fictional POST, then the exact original BIOS command sequence typed at 100 ms per
 * character with keystrokes, then the loading splash. Quick: a compressed POST summary, the whole
 * transcript at once and a brief splash, with no per-character steps. Reduced motion keeps the
 * difference without typing or animation: classic reveals one command block at a time.
 */
import { BOOT_COMMANDS, bootTimeline } from './bootScript';

export const BOOT_STYLES = ['classic', 'quick'] as const;
export type BootStyle = (typeof BOOT_STYLES)[number];
export type BootPhase = 'menu' | 'post' | 'commands' | 'splash' | 'done';
export const PHASE_ORDER: readonly BootPhase[] = ['post', 'commands', 'splash', 'done'];

export type BootStep =
  | { at: number; kind: 'phase'; phase: Exclude<BootPhase, 'menu'> }
  /** Adds a POST line, or replaces the last one (the memory counter). */
  | { at: number; kind: 'post'; line: string; replace?: boolean }
  /** Appends to the command transcript. `key` marks a typed character (plays a keystroke). */
  | { at: number; kind: 'text'; text: string; key?: boolean };

export interface BootRun {
  steps: BootStep[];
  end: number;
}

/** Fictional power-on self test: boot theatre with the original branding, no real hardware. */
const MEMORY_K = 65536;
export const POST_LINES = [
  'Nostalgia BIOS v1.0.0, Retro Computing Corporation',
  'Processor: NOS-486DX2 at 66 MHz',
  `Memory test: ${MEMORY_K}K OK`,
  'Primary master: NOSTALGIA DISK',
  'Primary slave: none',
  'Keyboard: detected',
  'Modem: 56K dial-up ready',
] as const;

/** One original command with its processing dots and feedback, as the transcript prints it. */
export const commandBlock = (c: (typeof BOOT_COMMANDS)[number]) =>
  `${c.command}\n[PROCESSING]...\n${c.feedback}\n\n`;

const SPLASH = { classic: 2800, quick: 1000 } as const;
const POST_LINE_MS = 300;
const MEMORY_STEPS = 12;

const post = (at: number, line: string, replace = false): BootStep => ({
  at,
  kind: 'post',
  line,
  replace,
});
const phase = (at: number, p: Exclude<BootPhase, 'menu'>): BootStep => ({
  at,
  kind: 'phase',
  phase: p,
});

/** POST lines all at once (quick and reduced motion). */
const postSummary = (at: number) => POST_LINES.map((l) => post(at, l));

function classic(random: () => number): BootRun {
  const steps: BootStep[] = [phase(0, 'post'), post(0, POST_LINES[0])];
  let t = POST_LINE_MS;
  steps.push(post(t, POST_LINES[1]));
  // The memory counter climbs to its total, then each device line follows.
  for (let i = 1; i <= MEMORY_STEPS; i++) {
    t += 100;
    const k = Math.round((MEMORY_K * i) / MEMORY_STEPS);
    steps.push(post(t, i === MEMORY_STEPS ? POST_LINES[2] : `Memory test: ${k}K`, i > 1));
  }
  for (const line of POST_LINES.slice(3)) {
    t += POST_LINE_MS;
    steps.push(post(t, line));
  }
  t += 600;
  steps.push(phase(t, 'commands'));
  const original = bootTimeline(random);
  for (const s of original.steps)
    steps.push({ at: t + s.at, kind: 'text', text: s.text, key: s.key });
  t += original.end + 300;
  steps.push(phase(t, 'splash'));
  t += SPLASH.classic;
  steps.push(phase(t, 'done'));
  return { steps, end: t };
}

function classicReduced(): BootRun {
  const steps: BootStep[] = [phase(0, 'post'), ...postSummary(0), phase(600, 'commands')];
  let t = 600;
  for (const c of BOOT_COMMANDS) {
    steps.push({ at: t, kind: 'text', text: commandBlock(c) });
    t += 700;
  }
  steps.push(phase(t, 'splash'), phase(t + SPLASH.quick, 'done'));
  return { steps, end: t + SPLASH.quick };
}

function quick(): BootRun {
  const text = BOOT_COMMANDS.map(commandBlock).join('');
  const steps: BootStep[] = [
    phase(0, 'post'),
    ...postSummary(0),
    phase(350, 'commands'),
    { at: 350, kind: 'text', text },
    phase(700, 'splash'),
    phase(700 + SPLASH.quick, 'done'),
  ];
  return { steps, end: 700 + SPLASH.quick };
}

export function bootRun(
  mode: BootStyle,
  { reducedMotion = false, random = Math.random } = {},
): BootRun {
  if (mode === 'quick') return quick();
  return reducedMotion ? classicReduced() : classic(random);
}

export interface BootView {
  phase: BootPhase;
  post: string[];
  text: string;
}
export const MENU_VIEW: BootView = { phase: 'menu', post: [], text: '' };

/** Applies one step to the visible state. Pure, so the screen is a fold over the timeline. */
export function applyStep(v: BootView, s: BootStep): BootView {
  if (s.kind === 'phase') return { ...v, phase: s.phase };
  if (s.kind === 'text') return { ...v, text: v.text + s.text };
  return { ...v, post: s.replace ? [...v.post.slice(0, -1), s.line] : [...v.post, s.line] };
}
