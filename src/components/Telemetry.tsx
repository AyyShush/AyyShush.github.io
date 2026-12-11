import {
  type AggregateMetric,
  METRIC_DEFS,
  METRIC_GROUPS,
  type MetricGroup,
  SERVICE_LABELS,
  type ServiceState,
  type StatusSnapshot,
  type StatusView,
} from '../lib/status';
import { STATUS_FEED_CONFIGURED, useStatus } from '../lib/useStatus';

/** Shared telemetry views: the Desktop's Task Manager and gadgets and the Web home page use these. */

export const STATE_LABEL: Record<ServiceState, string> = {
  operational: 'Running',
  degraded: 'Degraded',
  unavailable: 'Not responding',
  unknown: 'Unknown',
};

export const snapshotOf = (v: StatusView): StatusSnapshot | null =>
  v.kind === 'ok' || v.kind === 'stale' ? v.snapshot : null;

export const feedLabel = (v: StatusView) =>
  ({
    loading: 'Checking…',
    'not-configured': 'Not set up yet',
    unavailable: 'Could not be read',
    ok: 'Live',
    stale: 'Out of date',
  })[v.kind];

export const fmtTime = (d: Date) =>
  `${d.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC`;

/** One row per approved service: from the feed when there is one, otherwise Unknown. */
export function serviceRows(v: StatusView) {
  const snap = snapshotOf(v);
  return Object.entries(SERVICE_LABELS).map(([id, label]) => {
    const s = snap?.services.find((x) => x.id === id);
    return {
      id,
      label,
      state: (s?.state ?? 'unknown') as ServiceState,
      availability: s?.availability ?? null,
    };
  });
}

/** Every approved aggregate in a group, with the feed's value or null (Unknown). */
export function metricRows(v: StatusView, group: MetricGroup) {
  const snap = snapshotOf(v);
  return Object.entries(METRIC_DEFS)
    .filter(([, d]) => d.group === group)
    .map(([id, d]) => ({ id, ...d, value: snap?.metrics.find((m) => m.id === id)?.value ?? null }));
}

export function fmtValue(m: Pick<AggregateMetric, 'unit' | 'value'>): string {
  if (m.value === null) return 'Unknown';
  if (m.unit === 'percent') return `${m.value.toFixed(1)}%`;
  if (m.unit === 'hours') return `${m.value.toFixed(1)} h`;
  if (m.unit === 'ms') return `${Math.round(m.value)} ms`;
  return m.value.toLocaleString('en-GB');
}

/** A two-column table of one group's aggregates. */
export function MetricTable({ view, group }: { view: StatusView; group: MetricGroup }) {
  return (
    <table className="xp-table">
      <caption className="visually-hidden">{METRIC_GROUPS[group]} figures</caption>
      <thead>
        <tr>
          <th scope="col">Measure</th>
          <th scope="col">Value</th>
          <th scope="col">When</th>
        </tr>
      </thead>
      <tbody>
        {metricRows(view, group).map((m) => (
          <tr key={m.id}>
            <th scope="row">{m.label}</th>
            <td>
              {m.unit === 'percent' && m.value !== null && (
                <meter min={0} max={100} value={m.value} aria-hidden="true" />
              )}{' '}
              {fmtValue(m)}
            </td>
            <td className="muted">{m.period}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Feed state in one line, so stale or missing data is never mistaken for live data. */
export function FeedNote({ view }: { view: StatusView }) {
  const snap = snapshotOf(view);
  return (
    <p className="muted small">
      Feed: {feedLabel(view)}
      {snap && <> · last update {fmtTime(snap.generatedAt)}</>}
      {view.kind === 'stale' && ' · may not reflect the current state'}
      {!STATUS_FEED_CONFIGURED && ' · every figure is Unknown until the public feed is published'}
    </p>
  );
}

const PANEL_GROUPS: MetricGroup[] = [
  'infrastructure',
  'applications',
  'minecraft',
  'discord',
  'ai',
];

/** The live overview on the Web home page: services, then each group's aggregates. */
export function TelemetryPanel() {
  const view = useStatus();
  return (
    <div className="telemetry-panel" aria-live="polite">
      <ul className="status-list">
        {serviceRows(view).map((r) => (
          <li key={r.id}>
            <span className={`led led-${r.state}`} aria-hidden="true" />
            {r.label}: <strong>{STATE_LABEL[r.state]}</strong>
          </li>
        ))}
      </ul>
      <dl className="telemetry-groups">
        {PANEL_GROUPS.map((g) => (
          <div key={g}>
            <dt>{METRIC_GROUPS[g]}</dt>
            {metricRows(view, g).map((m) => (
              <dd key={m.id}>
                {m.label}
                {m.period !== 'now' && ` (${m.period})`}: <strong>{fmtValue(m)}</strong>
              </dd>
            ))}
          </div>
        ))}
      </dl>
      <FeedNote view={view} />
    </div>
  );
}

/** The approved measures, without values: for pages that ship no JavaScript. */
export function MetricCatalogue() {
  return (
    <dl className="telemetry-groups">
      {PANEL_GROUPS.map((g) => (
        <div key={g}>
          <dt>{METRIC_GROUPS[g]}</dt>
          {Object.values(METRIC_DEFS)
            .filter((d) => d.group === g)
            .map((d) => (
              <dd key={`${d.label}${d.period}`}>
                {d.label}
                {d.period !== 'now' && ` (${d.period})`}
              </dd>
            ))}
        </div>
      ))}
    </dl>
  );
}
