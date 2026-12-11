import { fmtValue, metricRows, STATE_LABEL, serviceRows } from '../components/Telemetry';
import type { StatusView } from '../lib/status';
import { useStatus } from '../lib/useStatus';
import { usePrefs } from './prefs';

/** Desktop gadgets: each is a themed window-like card that can be switched on in Control Panel. */
export const GADGETS = [
  { id: 'status', title: 'System status' },
  { id: 'infrastructure', title: 'Infrastructure' },
  { id: 'discord', title: 'Discord community' },
  { id: 'minecraft', title: 'Minecraft' },
  { id: 'ai', title: 'Agent Smith AI' },
] as const;
export type GadgetId = (typeof GADGETS)[number]['id'];
export const GADGET_IDS: GadgetId[] = GADGETS.map((g) => g.id);

function Gadget({ id, title, view }: { id: GadgetId; title: string; view: StatusView }) {
  const { open } = usePrefs();
  return (
    <aside className="desklet" aria-label={`${title} gadget`}>
      <p className="desklet-title">{title}</p>
      <ul>
        {id === 'status'
          ? serviceRows(view).map((r) => (
              <li key={r.id}>
                <span className={`led led-${r.state}`} aria-hidden="true" />
                {r.label}: {STATE_LABEL[r.state]}
              </li>
            ))
          : metricRows(view, id).map((m) => (
              <li key={m.id}>
                {m.label}: <strong>{fmtValue(m)}</strong>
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

/** The gadgets switched on in Control Panel, stacked down the right of the desktop. */
export function Gadgets({ ids }: { ids: GadgetId[] }) {
  const view = useStatus();
  if (!ids.length) return null;
  return (
    <div className="desklets">
      {GADGETS.filter((g) => ids.includes(g.id)).map((g) => (
        <Gadget key={g.id} id={g.id} title={g.title} view={view} />
      ))}
    </div>
  );
}
