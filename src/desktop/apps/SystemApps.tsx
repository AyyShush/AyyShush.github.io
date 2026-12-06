import { useState } from 'react';
import { AppLink } from '../../components/AppLink';
import { StatusGadget } from '../../components/StatusGadget';
import { experience, profile, projectBySlug, projectHref, services } from '../../content';
import { LAYERS } from '../../views/InfraView';
import { iconHandlers } from '../iconHandlers';
import { usePrefs } from '../prefs';
import { Tabs } from './Tabs';

function DialogButtons() {
  const { close } = usePrefs();
  return (
    <div className="xp-dialog-buttons">
      <button type="button" className="xp-button" onClick={() => close('/about/')}>
        OK
      </button>
      <button type="button" className="xp-button" onClick={() => close('/about/')}>
        Cancel
      </button>
      <button type="button" className="xp-button" disabled>
        Apply
      </button>
    </div>
  );
}

/** About Me as System Properties: who, experience, skills with evidence, CV. */
export function SystemProperties() {
  const { open } = usePrefs();
  return (
    <div className="xp-dialog system-properties">
      <Tabs
        id="sysprops"
        tabs={[
          {
            label: 'General',
            body: (
              <div className="sysprops-general">
                <img src="/icons/computer.svg" alt="" width={96} height={96} />
                <div>
                  <p className="xp-label">System:</p>
                  <p className="xp-indent">
                    Nostalgia OS
                    <br />
                    Portfolio edition
                  </p>
                  <p className="xp-label">Registered to:</p>
                  <p className="xp-indent">
                    <strong>{profile.name}</strong>
                    <br />
                    {profile.role}
                  </p>
                  <p className="xp-label">About:</p>
                  <div className="xp-indent">
                    <p>{profile.headline}</p>
                    {profile.summary.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                    <p className="muted">{profile.availability}</p>
                  </div>
                </div>
              </div>
            ),
          },
          {
            label: 'Experience',
            body: (
              <div className="xp-scroll">
                {experience.map((e) => (
                  <fieldset key={e.id} className="xp-group">
                    <legend>
                      {e.organisation}: {e.role}
                      {e.period ? ` (${e.period})` : ''}
                    </legend>
                    <ul>
                      {e.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </fieldset>
                ))}
              </div>
            ),
          },
          {
            label: 'Skills',
            body: (
              <div className="xp-scroll">
                <fieldset className="xp-group">
                  <legend>Strengths</legend>
                  <ul>
                    {profile.strengths.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </fieldset>
                <fieldset className="xp-group">
                  <legend>Evidence</legend>
                  <ul>
                    {services.map((s) => (
                      <li key={s.id}>
                        {s.title}:{' '}
                        {s.evidence.map((slug, i) => (
                          <span key={slug}>
                            {i > 0 && ', '}
                            <AppLink href={projectHref(slug)}>
                              {projectBySlug(slug)?.title ?? slug}
                            </AppLink>
                          </span>
                        ))}
                      </li>
                    ))}
                  </ul>
                </fieldset>
              </div>
            ),
          },
          {
            label: 'CV',
            body: (
              <div className="xp-scroll">
                <p>AayushCV.txt is a plain-text summary built from the same verified facts.</p>
                <button type="button" className="xp-button" onClick={() => open('cv')}>
                  Open AayushCV.txt
                </button>
                <p>
                  {profile.cvHref ? (
                    <AppLink href={profile.cvHref}>Download the full CV (PDF)</AppLink>
                  ) : (
                    <span className="muted">A downloadable CV is not available yet.</span>
                  )}
                </p>
              </div>
            ),
          },
        ]}
      />
      <DialogButtons />
    </div>
  );
}

/** My Computer: places, the logical system map (no private topology) and public status. */
export function MyComputer() {
  const { open } = usePrefs();
  const [selected, setSelected] = useState<string | null>(null);
  const places = [
    { label: 'My Documents', icon: '/icons/xp-folder.png', target: 'docs' },
    { label: 'Projects', icon: '/icons/xp-folder.png', target: '/projects/' },
    { label: 'Control Panel', icon: '/icons/control.svg', target: 'control' },
    { label: 'Task Manager', icon: '/icons/computer.svg', target: 'taskmgr' },
  ];
  return (
    <div className="explorer my-computer">
      <div className="top-toolbar menu-strip" aria-hidden="true">
        <span>File</span>
        <span>Edit</span>
        <span>View</span>
        <span>Favorites</span>
        <span>Tools</span>
        <span>Help</span>
      </div>
      <div className="my-computer-body">
        <section aria-labelledby="mc-places">
          <h3 id="mc-places" className="xp-section-title">
            Files Stored on This Computer
          </h3>
          <ul className="folder-view">
            {places.map((p) => (
              <li key={p.label}>
                <button
                  type="button"
                  className={`icon${selected === p.label ? ' selected' : ''}`}
                  {...iconHandlers(
                    () => open(p.target),
                    () => setSelected(p.label),
                  )}
                >
                  <img src={p.icon} alt="" width={48} height={48} />
                  <span className="icon-text">{p.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="mc-systems">
          <h3 id="mc-systems" className="xp-section-title">
            System Components (logical view)
          </h3>
          <ol className="mc-layers">
            {LAYERS.map((l) => (
              <li key={l.name}>
                <img src="/icons/computer.svg" alt="" width={24} height={24} />
                <span>{l.name}</span>
                <span className={`mc-tag mc-tag-${l.tag.replace(' ', '-')}`}>{l.tag}</span>
              </li>
            ))}
          </ol>
          <p className="small">
            Generic names only. This website never talks to the private systems.{' '}
            <AppLink href={projectHref('observatory')}>Observatory case study</AppLink> ·{' '}
            <AppLink href={projectHref('homelab')}>Homelab overview</AppLink>
          </p>
        </section>
        <section aria-labelledby="mc-status">
          <h3 id="mc-status" className="xp-section-title">
            Public Status
          </h3>
          <StatusGadget />
        </section>
      </div>
    </div>
  );
}
