/**
 * Internet Explorer's history: one browser per desktop, shared by every link that opens a page
 * in it. Pages are Youtoob's own local pages or allowlisted site routes; nothing external is
 * ever loaded into the browser.
 */
import { findRoute, NOT_FOUND } from '../app/routes';

export type Page =
  | { kind: 'home' }
  | { kind: 'video'; id: string }
  | { kind: 'route'; path: string };

export interface BrowserState {
  pages: Page[];
  i: number;
  /** Bumped by Refresh so the page re-mounts. */
  reloads: number;
}

const HOME: Page = { kind: 'home' };
let state: BrowserState = { pages: [HOME], i: 0, reloads: 0 };
const listeners = new Set<() => void>();
const set = (s: BrowserState) => {
  state = s;
  for (const fn of listeners) fn();
};

export const samePage = (a: Page, b: Page) => JSON.stringify(a) === JSON.stringify(b);

export const browser = {
  get: () => state,
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  /** Opens a page; does nothing if it is already the current page (idempotent deep links). */
  go(p: Page) {
    if (samePage(state.pages[state.i], p)) return;
    set({ ...state, pages: [...state.pages.slice(0, state.i + 1), p], i: state.i + 1 });
  },
  step(d: number) {
    const i = Math.min(Math.max(state.i + d, 0), state.pages.length - 1);
    if (i !== state.i) set({ ...state, i });
  },
  reload() {
    set({ ...state, reloads: state.reloads + 1 });
  },
  reset() {
    set({ pages: [HOME], i: 0, reloads: 0 });
  },
};

export const currentPage = (s: BrowserState) => s.pages[s.i];

/** Site routes shown as pages in Internet Explorer (case studies, articles, contact). */
const BROWSER_ROUTES = /^\/(projects\/[^/]+|blog(\/[^/]+)?|contact)\/$/;

/** The browser page for a site path, or null when the path is not a browser page. */
export function pageForPath(path: string): Page | null {
  const route = findRoute(path);
  return route !== NOT_FOUND && BROWSER_ROUTES.test(route.path)
    ? { kind: 'route', path: route.path }
    : null;
}
