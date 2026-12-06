import { useEffect, useRef } from 'react';
import { usePrefs } from '../prefs';

/** Stand-in for the original alert() pop-ups, as a small OS dialog window. */
export function MessageBox({ id, text }: { id: string; text: string }) {
  const { close } = usePrefs();
  const ok = useRef<HTMLButtonElement>(null);
  useEffect(() => ok.current?.focus(), []);
  return (
    <div className="message-box" role="alertdialog" aria-describedby={`${id}-text`}>
      <p id={`${id}-text`}>
        <span className="message-box-icon" aria-hidden="true">
          i
        </span>
        {text}
      </p>
      <button type="button" className="xp-button" ref={ok} onClick={() => close(id)}>
        OK
      </button>
    </div>
  );
}
