/** A simple top-to-bottom architecture diagram that stays readable as plain HTML. */
export function FlowDiagram({
  label,
  steps,
}: {
  label: string;
  steps: { name: string; tag?: string }[];
}) {
  return (
    <ol className="flow" aria-label={label}>
      {steps.map((s) => (
        <li key={s.name}>
          <span>{s.name}</span>
          {s.tag && (
            <>
              {' '}
              <span className={`badge badge-${s.tag.replace(' ', '-')}`}>{s.tag}</span>
            </>
          )}
        </li>
      ))}
    </ol>
  );
}
