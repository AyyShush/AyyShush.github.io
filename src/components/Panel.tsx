import type { ReactNode } from 'react';

/** A framed Nostalgia OS window used as a content panel in the Web edition. */
export function Panel({ title, id, children }: { title: string; id: string; children: ReactNode }) {
  return (
    <section className="panel" id={id} aria-labelledby={`${id}-title`}>
      <h2 className="title-bar" id={`${id}-title`}>
        {title}
      </h2>
      <div className="panel-body">{children}</div>
    </section>
  );
}
