import { type ReactNode, useState } from 'react';

/** Native XP-style tabs: a tablist of buttons over one panel, arrow keys move between tabs. */
export function Tabs({ id, tabs }: { id: string; tabs: { label: string; body: ReactNode }[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="xp-tabs">
      <div
        role="tablist"
        aria-label="Sections"
        className="xp-tablist"
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          const next = (active + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
          setActive(next);
          (e.currentTarget.children[next] as HTMLElement).focus();
        }}
      >
        {tabs.map((t, i) => (
          <button
            key={t.label}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
            tabIndex={i === active ? 0 : -1}
            className="xp-tab"
            onClick={() => setActive(i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        className="xp-tabpanel"
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${active}`}
      >
        {tabs[active].body}
      </div>
    </div>
  );
}
