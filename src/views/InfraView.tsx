import { AppLink } from '../components/AppLink';
import { FlowDiagram } from '../components/FlowDiagram';
import { StatusGadget } from '../components/StatusGadget';
import { projectHref } from '../content';

export const LAYERS = [
  { name: 'Linux compute nodes and application exporters', tag: 'running' },
  { name: 'Prometheus', tag: 'running' },
  { name: 'Observatory (.NET API)', tag: 'running' },
  { name: 'Private allowlisted publisher', tag: 'planned' },
  { name: 'Cached public JSON', tag: 'planned' },
  { name: 'Nostalgia OS Web and Desktop', tag: 'this site' },
];

export function InfraView() {
  return (
    <div className="prose">
      <p className="lead">
        My projects run on a small private homelab that I build, monitor and maintain myself.
      </p>
      <h3>How monitoring flows</h3>
      <FlowDiagram label="Monitoring data flow, from servers to this website" steps={LAYERS} />
      <h3>Principles</h3>
      <ul>
        <li>
          Prometheus stores time series. Application state lives in SQLite. Metrics are not copied
          twice.
        </li>
        <li>Upstream checks run concurrently with a limit, and each one fails on its own.</li>
        <li>Missing or stale data is shown as missing or stale, never as zero or healthy.</li>
        <li>
          This website never talks to the private systems. It will only read a small, pre-reduced
          status file that is published on a schedule.
        </li>
      </ul>
      <h3>Public status</h3>
      <StatusGadget />
      <p>
        Read more in the <AppLink href={projectHref('observatory')}>Observatory case study</AppLink>{' '}
        and the <AppLink href={projectHref('homelab')}>homelab overview</AppLink>.
      </p>
    </div>
  );
}
