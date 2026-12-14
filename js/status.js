// Status.exe: shows the public status snapshot published by the homelab.
//
// The page only reads ONE small public JSON file from cached cloud storage.
// There is no connection to the homelab itself, no credentials, and nothing
// is sent. The document is validated strictly; anything unexpected is shown
// as "unknown", never as healthy. Polls once a minute, only while the window
// is open and the tab is visible.
(function () {
  'use strict';

  const SERVICES = {
    smith: 'Agent Smith (Discord)',
    smith_ai: 'Smith AI replies',
    vera: 'VERA / Night City (Discord)',
    family: 'Family bot (Discord)',
    homelab: 'Homelab monitoring'
  };
  const STATES = {
    operational: { label: 'Operational', mark: '●' },
    degraded: { label: 'Degraded', mark: '▲' },
    down: { label: 'Down', mark: '■' },
    unknown: { label: 'Unknown', mark: '?' }
  };
  const MAX_BYTES = 4096;
  const POLL_MS = 60000;
  const ERROR_POLL_MS = 300000;
  const FETCH_TIMEOUT_MS = 8000;

  function statusUrl() {
    const meta = document.querySelector('meta[name="nostalgia-status-url"]');
    const value = meta ? meta.getAttribute('content') : '';
    try {
      const url = new URL(value);
      return url.protocol === 'https:' ? url.toString() : null;
    } catch (error) {
      return null;
    }
  }

  // Mirrors collectors/public_status.py in Observatory (schema 1).
  function validate(doc) {
    if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return null;
    const keys = Object.keys(doc).sort().join(',');
    if (keys !== 'generated_at,schema,services,stale_after_seconds' || doc.schema !== 1) return null;
    if (typeof doc.generated_at !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00Z$/.test(doc.generated_at)) return null;
    const generated = Date.parse(doc.generated_at);
    if (!Number.isFinite(generated)) return null;
    const staleAfter = Number(doc.stale_after_seconds);
    if (!Number.isInteger(staleAfter) || staleAfter < 300 || staleAfter > 3600) return null;
    if (!Array.isArray(doc.services) || doc.services.length > 10) return null;
    const rows = [];
    for (const row of doc.services) {
      if (!row || typeof row !== 'object' || !Object.prototype.hasOwnProperty.call(SERVICES, row.id)) continue;
      rows.push({ id: row.id, state: Object.prototype.hasOwnProperty.call(STATES, row.state) ? row.state : 'unknown' });
    }
    return { generated: generated, staleAfter: staleAfter, rows: rows };
  }

  function describeAge(ms) {
    const minutes = Math.round(ms / 60000);
    if (minutes < 1) return 'less than a minute ago';
    if (minutes === 1) return '1 minute ago';
    if (minutes < 120) return minutes + ' minutes ago';
    return Math.round(minutes / 60) + ' hours ago';
  }

  document.addEventListener('DOMContentLoaded', function () {
    const win = document.getElementById('statusWindow');
    if (!win) return;
    const summary = win.querySelector('#statusSummary');
    const body = win.querySelector('#statusRows');
    const updated = win.querySelector('#statusUpdated');
    const refresh = win.querySelector('#statusRefresh');
    let timer = null;
    let inFlight = false;

    function render(result, message) {
      body.textContent = '';
      Object.keys(SERVICES).forEach(function (id) {
        const found = result && result.rows.find(function (r) { return r.id === id; });
        const state = result && !result.stale && found ? found.state : 'unknown';
        const tr = document.createElement('tr');
        const name = document.createElement('th');
        name.scope = 'row';
        name.textContent = SERVICES[id];
        const cell = document.createElement('td');
        const badge = document.createElement('span');
        badge.className = 'status-badge status-' + state;
        const mark = document.createElement('span');
        mark.setAttribute('aria-hidden', 'true');
        mark.textContent = STATES[state].mark + ' ';
        badge.appendChild(mark);
        badge.appendChild(document.createTextNode(STATES[state].label));
        cell.appendChild(badge);
        tr.appendChild(name);
        tr.appendChild(cell);
        body.appendChild(tr);
      });
      summary.textContent = message;
    }

    function schedule(ms) {
      clearTimeout(timer);
      timer = null;
      if (win.style.display !== 'none' && document.visibilityState === 'visible') timer = setTimeout(load, ms);
    }

    async function load() {
      if (inFlight) return;
      const url = statusUrl();
      if (!url) {
        render(null, 'The public status feed is not connected yet, so every service shows as unknown.');
        updated.textContent = 'Not published yet.';
        return;
      }
      inFlight = true;
      refresh.disabled = true;
      summary.textContent = 'Checking…';
      const controller = new AbortController();
      const abort = setTimeout(function () { controller.abort(); }, FETCH_TIMEOUT_MS);
      try {
        const response = await fetch(url, {
          cache: 'no-cache', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error',
          signal: controller.signal
        });
        if (!response.ok) throw new Error('http');
        const text = await response.text();
        if (text.length > MAX_BYTES) throw new Error('size');
        const result = validate(JSON.parse(text));
        if (!result) throw new Error('schema');
        const age = Date.now() - result.generated;
        result.stale = age > result.staleAfter * 1000 || age < -10 * 60000;
        updated.textContent = 'Snapshot from ' + describeAge(Math.max(0, age)) + '.';
        render(result, result.stale
          ? 'The latest snapshot is out of date, so states are shown as unknown. The homelab may be offline or not publishing.'
          : 'Latest public snapshot. It is published every 5 minutes.');
        schedule(POLL_MS);
      } catch (error) {
        render(null, 'Could not load the status snapshot. Every service shows as unknown. It will try again in 5 minutes.');
        updated.textContent = 'Last attempt failed.';
        schedule(ERROR_POLL_MS);
      } finally {
        clearTimeout(abort);
        inFlight = false;
        refresh.disabled = false;
      }
    }

    refresh.addEventListener('click', load);
    win.addEventListener('window:open', load);
    win.addEventListener('window:close', function () { clearTimeout(timer); timer = null; });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && win.style.display !== 'none') load();
      else { clearTimeout(timer); timer = null; }
    });
    render(null, 'Open this window to check the latest snapshot.');
  });
})();
