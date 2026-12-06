/** Pure window-manager state. Kept free of React and the DOM so it can be unit tested. */

export interface WinSpec {
  id: string;
  title: string;
  icon: string;
  /** Preferred size, clamped to the viewport. */
  w?: number;
  h?: number;
}

export interface Win extends WinSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimised: boolean;
  maximised: boolean;
}

export interface Viewport {
  width: number;
  height: number;
}

export interface WmState {
  windows: Win[];
  nextZ: number;
  viewport: Viewport;
}

export type WmAction =
  | { type: 'open'; spec: WinSpec }
  | { type: 'close' | 'focus' | 'minimise' | 'toggleMaximise'; id: string }
  | { type: 'move'; id: string; x: number; y: number }
  | { type: 'resize'; id: string; w: number; h: number }
  | { type: 'viewport'; viewport: Viewport }
  /** Restart: every window closes. */
  | { type: 'reset' };

export const TASKBAR_H = 37;
export const MIN_W = 280;
export const MIN_H = 180;
const GRAB = 80; // px of title bar that must stay on screen

export const initialState = (viewport: Viewport): WmState => ({ windows: [], nextZ: 1, viewport });

export function clamp(win: Win, vp: Viewport): Win {
  const maxH = Math.max(MIN_H, vp.height - TASKBAR_H);
  const w = Math.min(Math.max(win.w, MIN_W), vp.width);
  const h = Math.min(Math.max(win.h, MIN_H), maxH);
  const x = Math.min(Math.max(win.x, GRAB - w), vp.width - GRAB);
  const y = Math.min(Math.max(win.y, 0), maxH - 32);
  return x === win.x && y === win.y && w === win.w && h === win.h ? win : { ...win, x, y, w, h };
}

/** The window shown on top: highest z among those not minimised. */
export const topWindow = (s: WmState) =>
  s.windows
    .filter((w) => !w.minimised)
    .reduce<Win | undefined>((a, b) => (!a || b.z > a.z ? b : a), undefined);

function update(s: WmState, id: string, fn: (w: Win) => Win): WmState {
  return { ...s, windows: s.windows.map((w) => (w.id === id ? clamp(fn(w), s.viewport) : w)) };
}

function raise(s: WmState, id: string): WmState {
  const z = s.nextZ;
  return { ...update(s, id, (w) => ({ ...w, z, minimised: false })), nextZ: z + 1 };
}

export function reducer(s: WmState, a: WmAction): WmState {
  switch (a.type) {
    case 'open': {
      if (s.windows.some((w) => w.id === a.spec.id)) return raise(s, a.spec.id);
      const n = s.windows.length % 8;
      const w = Math.round(Math.min(a.spec.w ?? 720, s.viewport.width - 40));
      const h = Math.round(Math.min(a.spec.h ?? 520, s.viewport.height - TASKBAR_H - 40));
      const win = clamp(
        {
          id: a.spec.id,
          title: a.spec.title,
          icon: a.spec.icon,
          x: 230 + n * 28,
          y: 24 + n * 28,
          w,
          h,
          z: s.nextZ,
          minimised: false,
          maximised: false,
        },
        s.viewport,
      );
      return { ...s, windows: [...s.windows, win], nextZ: s.nextZ + 1 };
    }
    case 'close':
      return { ...s, windows: s.windows.filter((w) => w.id !== a.id) };
    case 'focus':
      return topWindow(s)?.id === a.id ? s : raise(s, a.id);
    case 'minimise':
      return update(s, a.id, (w) => ({ ...w, minimised: true }));
    case 'toggleMaximise':
      return raise(
        update(s, a.id, (w) => ({ ...w, maximised: !w.maximised })),
        a.id,
      );
    case 'move':
      return update(s, a.id, (w) => ({ ...w, x: a.x, y: a.y }));
    case 'resize':
      return update(s, a.id, (w) => ({ ...w, w: a.w, h: a.h }));
    case 'viewport':
      return { ...s, viewport: a.viewport, windows: s.windows.map((w) => clamp(w, a.viewport)) };
    case 'reset':
      return initialState(s.viewport);
  }
}
