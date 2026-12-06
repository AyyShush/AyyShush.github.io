import { type KeyboardEvent, type PointerEvent, type ReactNode, useRef } from 'react';
import type { Win, WmAction } from './windows';

interface Props {
  win: Win;
  active: boolean;
  mobile: boolean;
  dispatch: (a: WmAction) => void;
  children: ReactNode;
}

const STEP = 16;

export function Window({ win, active, mobile, dispatch, children }: Props) {
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const fixed = mobile || win.maximised;
  const titleId = `win-${win.id.replace(':', '-')}-title`;

  // Drag by the title bar (mouse, pen and touch all use pointer events).
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (fixed || e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
    drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    dispatch({
      type: 'move',
      id: win.id,
      x: e.clientX - drag.current.dx,
      y: e.clientY - drag.current.dy,
    });
  };
  const endDrag = () => {
    drag.current = null;
  };

  // Keyboard: arrow keys move the window while its title bar has focus.
  const onTitleKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (fixed) return;
    const d = {
      ArrowLeft: [-STEP, 0],
      ArrowRight: [STEP, 0],
      ArrowUp: [0, -STEP],
      ArrowDown: [0, STEP],
    }[e.key];
    if (!d) return;
    e.preventDefault();
    dispatch({ type: 'move', id: win.id, x: win.x + d[0], y: win.y + d[1] });
  };

  const resize = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const onResizeDown = (e: PointerEvent<HTMLDivElement>) => {
    resize.current = { x: e.clientX, y: e.clientY, w: win.w, h: win.h };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.stopPropagation();
  };
  const onResizeMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = resize.current;
    if (r)
      dispatch({ type: 'resize', id: win.id, w: r.w + e.clientX - r.x, h: r.h + e.clientY - r.y });
  };

  const endResize = () => {
    resize.current = null;
  };

  const style = fixed
    ? { zIndex: win.z }
    : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z };

  return (
    <section
      className={`os-window draggable app-${win.id.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'x'}${active ? ' active' : ''}${fixed ? ' fixed' : ''}`}
      style={style}
      aria-labelledby={titleId}
      hidden={win.minimised || (mobile && !active)}
      onPointerDownCapture={() => dispatch({ type: 'focus', id: win.id })}
      onFocusCapture={() => dispatch({ type: 'focus', id: win.id })}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: title bar drag; keyboard users get arrow keys via tabIndex */}
      <div
        className="title-bar"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onDoubleClick={() => !mobile && dispatch({ type: 'toggleMaximise', id: win.id })}
        onKeyDown={onTitleKey}
        tabIndex={fixed ? -1 : 0}
      >
        <h2 id={titleId} className="title-bar-text">
          {win.title}
        </h2>
        <div className="title-bar-controls">
          <button
            type="button"
            aria-label={`Minimise ${win.title}`}
            onClick={() => dispatch({ type: 'minimise', id: win.id })}
          >
            _
          </button>
          {!mobile && (
            <button
              type="button"
              aria-label={`${win.maximised ? 'Restore' : 'Maximise'} ${win.title}`}
              onClick={() => dispatch({ type: 'toggleMaximise', id: win.id })}
            >
              {win.maximised ? '❐' : '□'}
            </button>
          )}
          <button
            type="button"
            className="close-btn"
            aria-label={`Close ${win.title}`}
            onClick={() => dispatch({ type: 'close', id: win.id })}
          >
            ×
          </button>
        </div>
      </div>
      <div className="window-body">{children}</div>
      {!fixed && (
        <div
          className="resize-handle"
          aria-hidden="true"
          onPointerDown={onResizeDown}
          onPointerMove={onResizeMove}
          onPointerUp={endResize}
          onPointerCancel={endResize}
          onLostPointerCapture={endResize}
        />
      )}
    </section>
  );
}
