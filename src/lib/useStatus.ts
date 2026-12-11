import { useEffect, useState } from 'react';
import { isStale, parseStatus, type StatusSnapshot, type StatusView } from './status';

const FEED_URL: string | undefined = import.meta.env.VITE_STATUS_URL;
const REFRESH_MS = 5 * 60_000;
const TIMEOUT_MS = 8_000;
const MAX_FEED_BYTES = 32 * 1024;

export async function readStatusBody(res: Response): Promise<unknown> {
  const size = Number(res.headers.get('content-length'));
  if (size > MAX_FEED_BYTES || !res.body) throw new Error('Invalid feed size');
  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0;
  let body = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_FEED_BYTES) throw new Error('Feed too large');
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode());
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

// One shared poller per page, however many gadgets are mounted.
let current: StatusView = FEED_URL ? { kind: 'loading' } : { kind: 'not-configured' };
let lastGood: StatusSnapshot | null = null;
const listeners = new Set<(v: StatusView) => void>();
let timer: ReturnType<typeof setInterval> | undefined;
let controller: AbortController | undefined;

function publish(v: StatusView) {
  current = v;
  for (const l of listeners) l(v);
}

async function poll(url: string) {
  controller?.abort();
  const ctrl = new AbortController();
  controller = ctrl;
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    ctrl.abort();
  }, TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      credentials: 'omit',
      cache: 'no-cache',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
    });
    if (!res.ok) throw new Error(String(res.status));
    const now = new Date();
    const snap = parseStatus(await readStatusBody(res), now);
    if (!snap) return publish({ kind: 'unavailable' });
    lastGood = snap;
    publish({ kind: isStale(snap, now) ? 'stale' : 'ok', snapshot: snap });
  } catch {
    // Cancelled on purpose (unmount or a newer poll): not a feed failure.
    if (ctrl.signal.aborted && !timedOut) return;
    // Keep the last valid snapshot, but never present it as live.
    publish(lastGood ? { kind: 'stale', snapshot: lastGood } : { kind: 'unavailable' });
  } finally {
    clearTimeout(timeout);
  }
}

export const STATUS_FEED_CONFIGURED = Boolean(FEED_URL);

export function useStatus(): StatusView {
  const [view, setView] = useState<StatusView>(current);
  useEffect(() => {
    if (!FEED_URL) return;
    const url = FEED_URL;
    listeners.add(setView);
    if (listeners.size === 1) {
      void poll(url);
      timer = setInterval(() => void poll(url), REFRESH_MS);
    }
    return () => {
      listeners.delete(setView);
      if (listeners.size === 0) {
        clearInterval(timer);
        controller?.abort();
      }
    };
  }, []);
  return view;
}
