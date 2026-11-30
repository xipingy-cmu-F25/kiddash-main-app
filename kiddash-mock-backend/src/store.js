// localStorage-backed state for the Kiddash mock backend.
// One JSON blob under one key. Tabs stay in sync through the `storage` event,
// so a teacher tab and a parent tab can run the same pickup side by side.
//
// Two-phone demo (docs/demo-scenario.md §1): with `remote`, the blob also lives on the
// laptop's demo server (server/demoSync.js). Every change is pushed there with the version
// it was based on; other phones get it over Server-Sent Events. If someone else changed the
// data first, the server answers 409 with its copy and the change is re-applied on top of it.

import { buildSeed, SCHEMA_VERSION } from './seed.js';

export const STORAGE_KEY = 'kiddash:mock-db';

function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

function safeStorage(storage) {
  try {
    const s = storage ?? globalThis.localStorage;
    if (!s) return memoryStorage();
    s.getItem('__kiddash_probe__');
    return s;
  } catch {
    return memoryStorage(); // private mode, blocked storage, Node without a shim
  }
}

/**
 * @param {object} [options]
 * @param {{ baseUrl: string }} [options.remote] Sync with the demo server at `baseUrl` (e.g. "/demo-api").
 * @param {() => number} [options.clock] This device's own clock (tests pass a skewed one).
 */
export function createStore({ storage, key = STORAGE_KEY, scenario = 'teacher-start', remote, clock = Date.now } = {}) {
  const store = safeStorage(storage);
  const listeners = new Set();
  let state = null;
  let version = 0; // server version this copy is based on (remote only)
  let pushing = Promise.resolve();
  // With the demo server, real time is the laptop's: phone clocks can be minutes apart, and the
  // demo clock (and every message time) runs on it.
  let clockOffset = 0;
  const realNow = () => clock() + clockOffset;
  /** `sentAt`/`receivedAt` are this device's clock around the request that got `serverNow`. */
  const learnClock = (serverNow, sentAt, receivedAt = sentAt) => {
    if (typeof serverNow === 'number') clockOffset = serverNow - (sentAt + receivedAt) / 2;
  };

  function read() {
    try {
      const raw = store.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed?.schemaVersion === SCHEMA_VERSION ? parsed : null;
    } catch {
      return null;
    }
  }

  function write() {
    try {
      store.setItem(key, JSON.stringify(state));
    } catch (err) {
      console.warn('[kiddash-mock] could not save to localStorage', err);
    }
  }

  function emit() {
    for (const fn of listeners) {
      try { fn(state); } catch (err) { console.error(err); }
    }
  }

  state = read();
  if (!state) {
    state = buildSeed(scenario, new Date(realNow()));
    write();
  }

  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('storage', (e) => {
      if (e.key !== key) return;
      const next = read();
      if (next) { state = next; emit(); }
    });
  }

  // ---------- demo server sync ----------
  // 'local' = no demo server; 'connecting' → 'connected'; 'disconnected' while it can't be reached.
  let status = remote ? 'connecting' : 'local';
  let epoch = null; // which run of the demo server `version` belongs to
  const statusListeners = new Set();
  const setStatus = (next) => {
    if (next === status) return;
    status = next;
    for (const fn of statusListeners) {
      try { fn(status); } catch (err) { console.error(err); }
    }
  };

  const adopt = (next) => {
    if (!next?.state || next.state.schemaVersion !== SCHEMA_VERSION) return false;
    // A restarted server counts from 1 again: take its copy whatever version this phone had.
    if (next.epoch === epoch && next.version <= version) return false;
    epoch = next.epoch;
    version = next.version;
    state = next.state;
    write();
    emit();
    return true;
  };

  /** Send the current state. `replay` re-applies the change if the server had a newer copy. */
  function push({ replay, force = false } = {}) {
    if (!remote) return;
    pushing = pushing.then(async () => {
      for (let attempt = 0; attempt < 4; attempt += 1) {
        try {
          const body = JSON.stringify({ epoch, baseVersion: force ? null : version, state });
          const sentAt = clock();
          const res = await fetch(`${remote.baseUrl}/state`, {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body,
            // Lets a change finish even if the page reloads right after (browsers cap this at 64 KB).
            keepalive: body.length < 60000,
          });
          const reply = await res.json();
          learnClock(reply.serverNow, sentAt, clock());
          if (res.ok) {
            if (reply.epoch !== epoch) { epoch = reply.epoch; version = reply.version; }
            else version = Math.max(version, reply.version);
            setStatus('connected');
            return;
          }
          if (res.status !== 409 || !replay) { adopt(reply); return; }
          // Someone changed the data first (or the server restarted): take theirs, re-apply on top.
          epoch = reply.epoch;
          version = reply.version;
          state = reply.state;
          try { replay(state); } catch (err) { console.warn('[kiddash-mock] change no longer applies', err); }
          write();
          emit();
        } catch (err) {
          setStatus('disconnected');
          console.warn('[kiddash-mock] demo server unreachable; change kept on this phone only', err);
          return;
        }
      }
    });
  }

  let events = null;
  function follow() {
    if (typeof EventSource === 'undefined' || events) return;
    events = new EventSource(`${remote.baseUrl}/events`);
    events.onopen = () => setStatus('connected');
    // EventSource reconnects by itself; its first frame after that carries the server's copy.
    events.onerror = () => setStatus('disconnected');
    events.onmessage = (e) => {
      try {
        const frame = JSON.parse(e.data);
        learnClock(frame.serverNow, clock()); // a frame arrives within milliseconds on the LAN
        adopt(frame);
        setStatus('connected');
      } catch { /* ignore a bad frame */ }
    };
  }

  /** Load the server's copy, then follow its changes. Resolves once this phone is in sync. */
  async function connect() {
    if (!remote) return;
    try {
      const sentAt = clock();
      const res = await fetch(`${remote.baseUrl}/state`);
      if (!res.ok) throw new Error(`demo server answered ${res.status}`);
      const body = await res.json();
      learnClock(body.serverNow, sentAt, clock());
      if (!body.state || body.state.schemaVersion !== SCHEMA_VERSION) { epoch = body.epoch ?? null; push({ force: true }); }
      else adopt(body);
      setStatus('connected');
    } catch (err) {
      // Keep trying in the background: the phone joins as soon as the laptop answers.
      setStatus('disconnected');
      setTimeout(() => { void connect().catch(() => {}); }, 2000);
      if (!events) follow();
      throw err;
    }
    follow();
  }

  const ready = remote ? connect() : Promise.resolve();

  return {
    /** Current state. Treat as read-only; change it through `update`. */
    get: () => state,
    /** Run `fn(state)` to mutate, then save and notify subscribers. */
    update(fn) {
      const result = fn(state);
      write();
      emit();
      push({ replay: fn });
      return result;
    },
    reset(nextScenario = 'teacher-start') {
      state = buildSeed(nextScenario, new Date(realNow()));
      write();
      emit();
      push({ force: true });
      return state;
    },
    clear() {
      store.removeItem(key);
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    /** Tell subscribers to re-read without changing anything (e.g. a late pickup's time came). */
    notify: emit,
    /** Resolves when the first sync with the demo server is done (immediately without one). */
    ready,
    /** Real time in ms: the laptop's clock with the demo server, this device's without one. */
    realNow,
    /** 'local' (no demo server) · 'connecting' · 'connected' · 'disconnected'. */
    syncStatus: () => status,
    /** Called with the new status whenever it changes. Returns an unsubscribe function. */
    onSyncStatus(fn) {
      statusListeners.add(fn);
      return () => statusListeners.delete(fn);
    },
  };
}
