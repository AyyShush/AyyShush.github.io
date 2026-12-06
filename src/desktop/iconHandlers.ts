import type { KeyboardEvent } from 'react';

// Shared across icons: the pointer type of the latest press, read by the click that follows.
let lastPointer = 'mouse';

/**
 * Original desktop icon behaviour: a click selects, a double-click opens. Enter opens, and a
 * single tap opens on touch screens, where double-tap is not a reliable gesture.
 */
export function iconHandlers(activate: () => void, select: () => void = () => {}) {
  return {
    onPointerDown: (e: { pointerType: string }) => {
      lastPointer = e.pointerType;
    },
    onClick: () => (lastPointer === 'touch' ? activate() : select()),
    onDoubleClick: () => {
      if (lastPointer !== 'touch') activate();
    },
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        activate();
      }
    },
  };
}
