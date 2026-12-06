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

/** An approved aggregate across all machines or apps. Never per host, never a raw series. */
export interface AggregateMetric {
  id: string;
  label: string;
  unit: MetricUnit;
  /** null when too little of the window was observed to say anything honest. */
  value: number | null;
  windowSeconds: number;
}

export type MetricUnit = 'percent' | 'count';

export interface StatusSnapshot {
  generatedAt: Date;
  services: ServiceStatus[];
  /** Optional in schemaVersion 1; older feeds simply have none. */
  metrics: AggregateMetric[];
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

/**
 * Approved aggregate metric ids, their display names and units. The publisher may only send
 * these; anything else is dropped. Adding an id here is the approval step.
 */
export const METRIC_DEFS: Record<string, { label: string; unit: MetricUnit }> = {
  'infra.nodes_reporting': { label: 'Servers reporting', unit: 'count' },
  'infra.cpu_avg': { label: 'Average CPU use, all servers', unit: 'percent' },
  'infra.memory_avg': { label: 'Average memory use, all servers', unit: 'percent' },
  'infra.disk_max': { label: 'Fullest disk', unit: 'percent' },
  'apps.containers_running': { label: 'Containers running', unit: 'count' },
  'apps.bots_ready': { label: 'Discord bots ready', unit: 'count' },
};
const MAX_METRICS = 20;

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

/** One aggregate, or undefined when it is malformed (which rejects the whole feed). */
function parseMetric(m: unknown): AggregateMetric | null | undefined {
  if (!isObj(m) || typeof m.id !== 'string') return undefined;
  const def = METRIC_DEFS[m.id];
  if (!def) return null; // not approved: ignored
  const { value, windowSeconds, coverageSeconds } = m;
  if (
    m.unit !== def.unit ||
    !Number.isInteger(windowSeconds) ||
    (windowSeconds as number) <= 0 ||
    typeof coverageSeconds !== 'number' ||
    coverageSeconds < 0 ||
    coverageSeconds > (windowSeconds as number)
  )
    return undefined;
  if (value !== null) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return undefined;
    if (def.unit === 'percent' && value > 100) return undefined;
    if (def.unit === 'count' && !Number.isInteger(value)) return undefined;
  }
  const honest = value !== null && coverageSeconds >= (windowSeconds as number) * 0.9;
  return {
    id: m.id,
    ...def,
    value: honest ? (value as number) : null,
    windowSeconds: windowSeconds as number,
  };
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
  const metrics: AggregateMetric[] = [];
  if (input.metrics !== undefined) {
    if (!Array.isArray(input.metrics) || input.metrics.length > MAX_METRICS) return null;
    for (const m of input.metrics) {
      const parsed = parseMetric(m);
      if (parsed === undefined) return null;
      if (parsed && !metrics.some((x) => x.id === parsed.id)) metrics.push(parsed);
    }
  }
  return { generatedAt, services, metrics };
}

export const isStale = (snap: StatusSnapshot, now: Date) =>
  now.getTime() - snap.generatedAt.getTime() > STALE_AFTER_MS;
