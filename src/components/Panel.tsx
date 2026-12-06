import type { ReactNode } from 'react';

interface Props {
  title: string;
  icon?: string;
  id?: string;
  className?: string;
  children: ReactNode;
}

/** A framed Nostalgia OS window used as a content panel in the Web edition. */
export function Panel({ title, icon, id, className, children }: Props) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section className={`panel ${className ?? ''}`} id={id} aria-labelledby={headingId}>
      <h2 className="title-bar" id={headingId}>
        {icon && <img src={icon} alt="" width={16} height={16} />}
        {title}
      </h2>
      <div className="panel-body">{children}</div>
    </section>
  );
}
