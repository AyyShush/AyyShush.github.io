import { useIsDesktop } from './AppLink';
import { MetricCatalogue, TelemetryPanel } from './Telemetry';

/**
 * The public telemetry on a page. Web pages other than the home page ship no JavaScript, so they
 * list what is published and point to the live views; the Desktop edition shows the live panel.
 */
export function StatusGadget() {
  if (useIsDesktop()) return <TelemetryPanel />;
  return (
    <div className="status-gadget">
      <p>Published figures, all aggregates across every server or app:</p>
      <MetricCatalogue />
      <p>
        Live values: on the <a href="/#ecosystem">home page</a> or in{' '}
        <a href="/desktop/#taskmgr">Task Manager</a> in the Desktop edition.
      </p>
    </div>
  );
}
