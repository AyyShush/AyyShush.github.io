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
  group: MetricGroup;
  /** When the figure applies, for example "today (London time)". */
  period: string;
  /** null when too little of the window was observed to say anything honest. */
  value: number | null;
  windowSeconds: number;
}

export type MetricUnit = 'percent' | 'count' | 'hours' | 'ms';
export type MetricGroup = 'infrastructure' | 'applications' | 'minecraft' | 'discord' | 'ai';

export const METRIC_GROUPS: Record<MetricGroup, string> = {
  infrastructure: 'Infrastructure',
  applications: 'Applications',
  minecraft: 'Minecraft',
  discord: 'Discord',
  ai: 'AI',
};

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
type MetricDef = Pick<AggregateMetric, 'label' | 'unit' | 'group' | 'period'>;
const NOW = 'now';
const TODAY = 'today (London time)';
export const METRIC_DEFS: Record<string, MetricDef> = {
  'infra.nodes_reporting': {
    label: 'Servers reporting',
    unit: 'count',
    group: 'infrastructure',
    period: NOW,
  },
  'infra.cpu_avg': {
    label: 'Average CPU use',
    unit: 'percent',
    group: 'infrastructure',
    period: NOW,
  },
  'infra.memory_avg': {
    label: 'Average memory use',
    unit: 'percent',
    group: 'infrastructure',
    period: NOW,
  },
  'infra.disk_max': {
    label: 'Fullest disk',
    unit: 'percent',
    group: 'infrastructure',
    period: NOW,
  },
  'infra.alerts_firing': {
    label: 'Alerts firing',
    unit: 'count',
    group: 'infrastructure',
    period: NOW,
  },
  'apps.containers_running': {
    label: 'Containers running',
    unit: 'count',
    group: 'applications',
    period: NOW,
  },
  'apps.bots_ready': {
    label: 'Discord bots ready',
    unit: 'count',
    group: 'applications',
    period: NOW,
  },
  'apps.gateway_latency': {
    label: 'Average Discord gateway latency',
    unit: 'ms',
    group: 'applications',
    period: NOW,
  },
  'minecraft.servers_running': {
    label: 'Minecraft servers running',
    unit: 'count',
    group: 'minecraft',
    period: NOW,
  },
  'discord.members': { label: 'Community members', unit: 'count', group: 'discord', period: NOW },
  'discord.messages_today': {
    label: 'Messages from members',
    unit: 'count',
    group: 'discord',
    period: TODAY,
  },
  'discord.active_today': {
    label: 'Members active in chat or voice',
    unit: 'count',
    group: 'discord',
    period: TODAY,
  },
  'discord.voice_hours_today': {
    label: 'Time spent in voice',
    unit: 'hours',
    group: 'discord',
    period: TODAY,
  },
  'discord.joins_today': { label: 'New members', unit: 'count', group: 'discord', period: TODAY },
  'ai.backend_available': {
    label: 'Language model reachable',
    unit: 'count',
    group: 'ai',
    period: 'last request',
  },
  'ai.queue_depth': {
    label: 'Replies waiting to be generated',
    unit: 'count',
    group: 'ai',
    period: NOW,
  },
  'ai.workers_running': { label: 'AI workers running', unit: 'count', group: 'ai', period: NOW },
};
const MAX_METRICS = 40;
const MAX_MS = 600_000;
const MAX_WINDOW_SECONDS = 366 * 86400;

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
    windowSeconds > MAX_WINDOW_SECONDS ||
    !Number.isFinite(coverageSeconds) ||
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
  const def = Object.hasOwn(METRIC_DEFS, m.id) ? METRIC_DEFS[m.id] : undefined;
  if (!def) return null; // not approved: ignored
  const { value, windowSeconds, coverageSeconds } = m;
  if (
    m.unit !== def.unit ||
    !Number.isInteger(windowSeconds) ||
    (windowSeconds as number) <= 0 ||
    (windowSeconds as number) > MAX_WINDOW_SECONDS ||
    typeof coverageSeconds !== 'number' ||
    !Number.isFinite(coverageSeconds) ||
    coverageSeconds < 0 ||
    coverageSeconds > (windowSeconds as number)
  )
    return undefined;
  if (value !== null) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return undefined;
    if (def.unit === 'percent' && value > 100) return undefined;
    if (def.unit === 'count' && !Number.isSafeInteger(value)) return undefined;
    if (def.unit === 'ms' && value > MAX_MS) return undefined;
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
    const label = Object.hasOwn(SERVICE_LABELS, s.id) ? SERVICE_LABELS[s.id] : undefined;
    if (!label) continue;
    if (!STATES.includes(s.state as ServiceState)) return null;
    const availability = parseAvailability(s.availability);
    if (availability === undefined) return null;
    if (!services.some((existing) => existing.id === s.id))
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
