/**
 * The original BIOS boot sequence (js/loader.js), as a timeline so it can be tested without
 * timers. Pacing matches the original: 100 ms per character, "[PROCESSING]" with a dot every
 * 500 ms, 500 ms before the feedback line, then a random 500 to 1000 ms pause.
 */
export const BOOT_COMMANDS = [
  { command: '> load_disk', feedback: '[DISK LOADED SUCCESSFULLY]' },
  { command: '> load_nostalgia_os', feedback: '[OS READY]' },
  { command: '> load_user frosty', feedback: '[USER PROFILE LOADED]' },
  { command: '> initiate_sequence', feedback: '[SEQUENCE INITIATED]' },
] as const;

export const CHAR_MS = 100;
export const DOT_MS = 500;
export const FEEDBACK_MS = 500;

/** One step: at `at` ms, append `text`. `key` marks a typed character (plays a keystroke). */
export interface BootStep {
  at: number;
  text: string;
  key?: boolean;
}

export function bootTimeline(random: () => number = Math.random): {
  steps: BootStep[];
  end: number;
} {
  const steps: BootStep[] = [];
  let t = 0;
  for (const { command, feedback } of BOOT_COMMANDS) {
    for (const ch of command) {
      t += CHAR_MS;
      steps.push({ at: t, text: ch, key: true });
    }
    t += CHAR_MS; // the interval tick that notices the command is complete
    steps.push({ at: t, text: '\n[PROCESSING]' });
    for (let i = 0; i < 3; i++) {
      t += DOT_MS;
      steps.push({ at: t, text: '.' });
    }
    t += DOT_MS + FEEDBACK_MS; // fourth tick stops the dots, then the feedback timeout
    steps.push({ at: t, text: `\n${feedback}\n` });
    t += 500 + random() * 500;
    steps.push({ at: t, text: '\n' });
  }
  return { steps, end: t };
}

/** The whole transcript, as shown by quick boot and with reduced motion. */
export const BOOT_TRANSCRIPT = bootTimeline(() => 0)
  .steps.map((s) => s.text)
  .join('');
