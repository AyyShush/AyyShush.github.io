import { AppLink } from '../components/AppLink';
import { FlowDiagram } from '../components/FlowDiagram';
import { StatusGadget } from '../components/StatusGadget';
import { projectHref } from '../content';

export const LAYERS = [
  { name: 'Linux compute nodes and application exporters', tag: 'running' },
  { name: 'Prometheus', tag: 'running' },
  { name: 'Observatory (.NET API)', tag: 'running' },
  { name: 'Private allowlisted publisher', tag: 'built, not running' },
  { name: 'Public status file (Cloudflare R2)', tag: 'planned' },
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
      <h3>What this site can see</h3>
      <ul>
        <li>
          Only a small status file, published on a schedule. This website never talks to the private
          systems, and Observatory stays private.
        </li>
        <li>
          Only approved totals across every server or app: no machine names, addresses, people or
          raw series.
        </li>
        <li>Missing or stale data is shown as Unknown or out of date, never as zero or healthy.</li>
      </ul>
      <h3>Public telemetry</h3>
      <StatusGadget />
      <p>
        Read more in the <AppLink href={projectHref('observatory')}>Observatory case study</AppLink>{' '}
        and the <AppLink href={projectHref('homelab')}>homelab overview</AppLink>.
      </p>
    </div>
  );
}
