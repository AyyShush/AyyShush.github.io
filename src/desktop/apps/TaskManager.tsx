import { AppLink } from '../../components/AppLink';
import {
  feedLabel,
  fmtTime,
  MetricTable,
  STATE_LABEL,
  serviceRows,
  snapshotOf,
} from '../../components/Telemetry';
import { projectHref } from '../../content';
import { type MetricGroup, STALE_AFTER_MS, type StatusView } from '../../lib/status';
import { STATUS_FEED_CONFIGURED, useStatus } from '../../lib/useStatus';
import { Tabs } from './Tabs';

/** Which case study explains each public service id. */
const PROJECT: Record<string, string | undefined> = {
  observatory: 'observatory',
  society: 'society-bots',
  vicewave: 'vicewave',
  website: 'nostalgia-os',
};

/** What each tab cannot show yet, so a missing figure is explained rather than implied. */
const NOT_MEASURED: Partial<Record<MetricGroup, string>> = {
  minecraft:
    'Player counts are not collected yet: only whether each server is running is measured.',
  ai: 'Request and token totals over a day need a range query that Observatory does not offer yet, so they are not published.',
};

function Applications({ view }: { view: StatusView }) {
  return (
    <div className="xp-scroll">
      <table className="xp-table">
        <thead>
          <tr>
            <th scope="col">Task</th>
            <th scope="col">Status</th>
            <th scope="col">Availability</th>
          </tr>
        </thead>
        <tbody>
          {serviceRows(view).map((r) => (
            <tr key={r.id}>
              <th scope="row">
                <span className={`led led-${r.state}`} aria-hidden="true" />
                {PROJECT[r.id] ? (
                  <AppLink href={projectHref(PROJECT[r.id] as string)}>{r.label}</AppLink>
                ) : (
                  r.label
                )}
              </th>
              <td>{STATE_LABEL[r.state]}</td>
              <td>
                {r.availability
                  ? `${r.availability.percent.toFixed(2)}% over ${Math.round(r.availability.windowSeconds / 86400)} days`
                  : 'Not measured'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <MetricTable view={view} group="applications" />
    </div>
  );
}

function GroupTab({ view, group }: { view: StatusView; group: MetricGroup }) {
  return (
    <div className="xp-scroll">
      <MetricTable view={view} group={group} />
      {NOT_MEASURED[group] && <p className="muted small">{NOT_MEASURED[group]}</p>}
    </div>
  );
}

/**
 * Task Manager: the public status feed as a native tabbed app. Shows only approved services and
 * aggregates; anything missing, stale or unreadable says so. It controls nothing.
 */
export function TaskManager() {
  const view = useStatus();
  const snap = snapshotOf(view);
  const groups: [MetricGroup, string][] = [
    ['infrastructure', 'Infrastructure'],
    ['minecraft', 'Minecraft'],
    ['discord', 'Discord'],
    ['ai', 'AI'],
  ];
  return (
    <div className="xp-dialog task-manager">
      <Tabs
        id="taskman"
        tabs={[
          { label: 'Applications', body: <Applications view={view} /> },
          ...groups.map(([g, label]) => ({ label, body: <GroupTab view={view} group={g} /> })),
          {
            label: 'About the data',
            body: (
              <div className="xp-scroll">
                <dl className="xp-facts">
                  <dt>Feed</dt>
                  <dd>{feedLabel(view)}</dd>
                  <dt>Last update</dt>
                  <dd>{snap ? fmtTime(snap.generatedAt) : 'None'}</dd>
                  <dt>Out of date after</dt>
                  <dd>{STALE_AFTER_MS / 60_000} minutes</dd>
                </dl>
                <ul>
                  <li>
                    Everything comes from a small public summary published on a schedule. This site
                    never talks to the private systems.
                  </li>
                  <li>
                    Running means the service reported healthy at the last update. It is not an
                    uptime guarantee.
                  </li>
                  <li>
                    Figures are totals or averages across all servers or apps, computed before
                    publishing. No machine names, addresses, people or raw series leave the private
                    network.
                  </li>
                  <li>
                    A figure is shown only when enough of its window was observed; otherwise it says
                    Unknown, never zero.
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
        <span>Services: {serviceRows(view).length}</span>
        <span>Feed: {feedLabel(view)}</span>
      </div>
    </div>
  );
}
