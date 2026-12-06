/**
 * Client side of the public status contract (schemaVersion 1).
 * The browser only ever reads a small, pre-reduced static JSON file. Unknown fields are dropped,
 * unknown service ids are ignored, and anything malformed is treated as unavailable.
 */

export type ServiceState = 'operational' | 'degraded' | 'unavailable' | 'unknown';

export interface ServiceStatus {
  id: string;
  label: string;
  state: ServiceState;
  /** Percent over windowSeconds, or null when not measured. */
  availability: { percent: number; windowSeconds: number } | null;
}

export interface StatusSnapshot {
  generatedAt: Date;
  services: ServiceStatus[];
}

export type StatusView =
  | { kind: 'loading' }
  | { kind: 'not-configured' }
  | { kind: 'unavailable' }
  | { kind: 'ok' | 'stale'; snapshot: StatusSnapshot };

/** Approved public ids mapped to local display names. Nothing else is shown. */
export const SERVICE_LABELS: Record<string, string> = {
  society: 'Society bots',
  vicewave: 'ViceWave radio',
  observatory: 'Observatory',
  website: 'This website',
};

const STATES: ServiceState[] = ['operational', 'degraded', 'unavailable', 'unknown'];
export const STALE_AFTER_MS = 15 * 60_000;
const CLOCK_SKEW_MS = 2 * 60_000;
const MAX_SERVICES = 20;

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function parseAvailability(v: unknown): ServiceStatus['availability'] | undefined {
  if (v === null || v === undefined) return null;
  if (!isObj(v)) return undefined;
  const { percent, windowSeconds, coverageSeconds } = v;
  if (
    typeof percent !== 'number' ||
    typeof windowSeconds !== 'number' ||
    typeof coverageSeconds !== 'number' ||
    !Number.isFinite(percent) ||
    percent < 0 ||
    percent > 100 ||
    !Number.isInteger(windowSeconds) ||
    windowSeconds <= 0 ||
    coverageSeconds < 0 ||
    coverageSeconds > windowSeconds
  ) {
    return undefined;
  }
  // Not enough observed time to say anything honest.
  if (coverageSeconds < windowSeconds * 0.9) return null;
  return { percent, windowSeconds };
}

/** Returns a snapshot, or null if the payload must not be shown. */
export function parseStatus(input: unknown, now: Date): StatusSnapshot | null {
  if (!isObj(input) || input.schemaVersion !== 1) return null;
  if (typeof input.generatedAt !== 'string') return null;
  const generatedAt = new Date(input.generatedAt);
  if (Number.isNaN(generatedAt.getTime())) return null;
  if (generatedAt.getTime() - now.getTime() > CLOCK_SKEW_MS) return null;
  if (!Array.isArray(input.services) || input.services.length > MAX_SERVICES) return null;

  const services: ServiceStatus[] = [];
  for (const s of input.services) {
    if (!isObj(s) || typeof s.id !== 'string') return null;
    const label = SERVICE_LABELS[s.id];
    if (!label) continue;
    if (!STATES.includes(s.state as ServiceState)) return null;
    const availability = parseAvailability(s.availability);
    if (availability === undefined) return null;
    services.push({ id: s.id, label, state: s.state as ServiceState, availability });
  }
  return { generatedAt, services };
}

export const isStale = (snap: StatusSnapshot, now: Date) =>
  now.getTime() - snap.generatedAt.getTime() > STALE_AFTER_MS;
