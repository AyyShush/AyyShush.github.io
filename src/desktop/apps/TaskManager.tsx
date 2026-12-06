import { AppLink } from '../../components/AppLink';
import { projectHref } from '../../content';
import {
  METRIC_DEFS,
  SERVICE_LABELS,
  type ServiceState,
  STALE_AFTER_MS,
  type StatusView,
} from '../../lib/status';
import { STATUS_FEED_CONFIGURED, useStatus } from '../../lib/useStatus';
import { usePrefs } from '../prefs';
import { Tabs } from './Tabs';

const STATE: Record<ServiceState, string> = {
  operational: 'Running',
  degraded: 'Degraded',
  unavailable: 'Not responding',
  unknown: 'Unknown',
};

/** Which case study explains each public service id. */
const PROJECT: Record<string, string | undefined> = {
  observatory: 'observatory',
  society: 'society-bots',
  vicewave: 'vicewave',
  website: 'nostalgia-os',
};

const feedLabel = (v: StatusView) =>
  ({
    loading: 'Checking…',
    'not-configured': 'Not set up yet',
    unavailable: 'Could not be read',
    ok: 'Live',
    stale: 'Out of date',
  })[v.kind];

const fmt = (d: Date) =>
  `${d.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC`;

/** One row per approved service: from the feed when there is one, otherwise Unknown. */
function rows(v: StatusView) {
  const snap = v.kind === 'ok' || v.kind === 'stale' ? v.snapshot : null;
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

const span = (s: number) =>
  s >= 86400
    ? `${Math.round(s / 86400)} day${s < 172800 ? '' : 's'}`
    : s >= 3600
      ? `${Math.round(s / 3600)} h`
      : `${Math.round(s / 60)} min`;

/** Every approved aggregate, from the feed when present, otherwise Unknown. */
function Aggregates({ view }: { view: StatusView }) {
  const snap = view.kind === 'ok' || view.kind === 'stale' ? view.snapshot : null;
  return (
    <table className="xp-table">
      <caption>Across all servers and apps (aggregates only)</caption>
      <thead>
        <tr>
          <th scope="col">Measure</th>
          <th scope="col">Value</th>
        </tr>
      </thead>
      <tbody>
        {Object.entries(METRIC_DEFS).map(([id, def]) => {
          const m = snap?.metrics.find((x) => x.id === id);
          return (
            <tr key={id}>
              <th scope="row">{def.label}</th>
              <td>
                {m && m.value !== null ? (
                  <>
                    {def.unit === 'percent' && (
                      <meter min={0} max={100} value={m.value} aria-hidden="true" />
                    )}{' '}
                    {def.unit === 'percent' ? `${m.value.toFixed(1)}%` : m.value}{' '}
                    <span className="muted">(measured in the last {span(m.windowSeconds)})</span>
                  </>
                ) : (
                  'Unknown'
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/**
 * Task Manager: the public status feed as a native tabbed app. Shows only approved, coarse
 * states; anything missing, stale or unreadable says so. It controls nothing.
 */
export function TaskManager() {
  const view = useStatus();
  const list = rows(view);
  const snap = view.kind === 'ok' || view.kind === 'stale' ? view.snapshot : null;
  return (
    <div className="xp-dialog task-manager">
      <Tabs
        id="taskman"
        tabs={[
          {
            label: 'Applications',
            body: (
              <table className="xp-table">
                <thead>
                  <tr>
                    <th scope="col">Task</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((r) => (
                    <tr key={r.id}>
                      <th scope="row">
                        <span className={`led led-${r.state}`} aria-hidden="true" />
                        {PROJECT[r.id] ? (
                          <AppLink href={projectHref(PROJECT[r.id] as string)}>{r.label}</AppLink>
                        ) : (
                          r.label
                        )}
                      </th>
                      <td>{STATE[r.state]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ),
          },
          {
            label: 'Performance',
            body: (
              <div className="xp-scroll">
                <table className="xp-table">
                  <thead>
                    <tr>
                      <th scope="col">Service</th>
                      <th scope="col">Availability</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((r) => (
                      <tr key={r.id}>
                        <th scope="row">{r.label}</th>
                        <td>
                          {r.availability ? (
                            <>
                              <meter
                                min={0}
                                max={100}
                                value={r.availability.percent}
                                aria-hidden="true"
                              />{' '}
                              {r.availability.percent.toFixed(2)}% over{' '}
                              {Math.round(r.availability.windowSeconds / 86400)} days
                            </>
                          ) : (
                            'Not measured'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Aggregates view={view} />
              </div>
            ),
          },
          {
            label: 'About the data',
            body: (
              <div className="xp-scroll">
                <dl className="xp-facts">
                  <dt>Feed</dt>
                  <dd>{feedLabel(view)}</dd>
                  <dt>Last update</dt>
                  <dd>{snap ? fmt(snap.generatedAt) : 'None'}</dd>
                  <dt>Out of date after</dt>
                  <dd>{STALE_AFTER_MS / 60_000} minutes</dd>
                </dl>
                <ul>
                  <li>
                    States come from a small public summary published on a schedule. This site never
                    talks to the private systems.
                  </li>
                  <li>
                    Running means the service reported healthy at the last update. It is not an
                    uptime guarantee.
                  </li>
                  <li>
                    Availability is shown only when enough of the time window was observed;
                    otherwise it says Not measured.
                  </li>
                  <li>Missing or old data is shown as Unknown or out of date, never as healthy.</li>
                  <li>
                    Performance figures are aggregates across all machines or apps, computed before
                    publishing. No machine names, addresses or raw series leave the private network.
                  </li>
                </ul>
                {!STATUS_FEED_CONFIGURED && (
                  <p className="muted">
                    The public feed is not set up yet, so every state is Unknown.
                  </p>
                )}
              </div>
            ),
          },
        ]}
      />
      <div className="xp-statusbar">
        <span>Services: {list.length}</span>
        <span>Feed: {feedLabel(view)}</span>
      </div>
    </div>
  );
}

/** A small period-style desktop gadget with the same data; opens Task Manager. */
export function StatusDesklet() {
  const view = useStatus();
  const { open } = usePrefs();
  return (
    <aside className="desklet" aria-label="System status gadget">
      <p className="desklet-title">System status</p>
      <ul>
        {rows(view).map((r) => (
          <li key={r.id}>
            <span className={`led led-${r.state}`} aria-hidden="true" />
            {r.label}: {STATE[r.state]}
          </li>
        ))}
      </ul>
      <p className="desklet-foot">
        {view.kind === 'stale' ? 'Out of date. ' : ''}
        {view.kind === 'not-configured' ? 'Feed not set up yet. ' : ''}
        <button type="button" className="linklike" onClick={() => open('taskmgr')}>
          Task Manager
        </button>
      </p>
    </aside>
  );
}
