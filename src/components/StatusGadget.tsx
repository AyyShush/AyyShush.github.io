import type { ServiceState } from '../lib/status';
import { STATUS_FEED_CONFIGURED, useStatus } from '../lib/useStatus';
import { useIsDesktop } from './AppLink';

const STATE_LABEL: Record<ServiceState, string> = {
  operational: 'Operational',
  degraded: 'Degraded',
  unavailable: 'Down',
  unknown: 'Unknown',
};

const fmt = (d: Date) =>
  `${d.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC`;

const fmtWindow = (s: number) =>
  s >= 86400 ? `${Math.round(s / 86400)} days` : `${Math.round(s / 3600)} hours`;

/** Shared public status gadget. Shows honest "unavailable" states rather than invented numbers. */
export function StatusGadget() {
  // Web pages are static HTML with no JavaScript, so only the Desktop edition can poll the feed.
  if (!useIsDesktop() && STATUS_FEED_CONFIGURED) {
    return (
      <p className="status-gadget">
        <a href="/desktop/#/infrastructure/">See live status in the Desktop edition</a>
      </p>
    );
  }
  return <LiveStatus />;
}

function LiveStatus() {
  const view = useStatus();
  return (
    <div className="status-gadget" aria-live="polite">
      {view.kind === 'loading' && <p>Checking status…</p>}
      {(view.kind === 'not-configured' || view.kind === 'unavailable') && (
        <p>
          <span className="led led-unknown" aria-hidden="true" />
          Live status is unavailable.{' '}
          {view.kind === 'not-configured'
            ? 'The public status feed has not been set up yet.'
            : 'The status feed could not be read.'}
        </p>
      )}
      {(view.kind === 'ok' || view.kind === 'stale') && (
        <>
          {view.kind === 'stale' && (
            <p className="status-stale">
              This data is out of date and may not reflect current state.
            </p>
          )}
          <ul className="status-list">
            {view.snapshot.services.map((s) => (
              <li key={s.id}>
                <span className={`led led-${s.state}`} aria-hidden="true" />
                {s.label}: <strong>{STATE_LABEL[s.state]}</strong>
                {s.availability && (
                  <span className="muted">
                    {' '}
                    ({s.availability.percent.toFixed(2)}% over{' '}
                    {fmtWindow(s.availability.windowSeconds)})
                  </span>
                )}
              </li>
            ))}
          </ul>
          {import.meta.env.VITE_STATUS_URL?.startsWith('/__dev/') && (
            <p className="status-stale">Development sample data, not real readings.</p>
          )}
          <p className="muted">Last updated {fmt(view.snapshot.generatedAt)}</p>
        </>
      )}
    </div>
  );
}
