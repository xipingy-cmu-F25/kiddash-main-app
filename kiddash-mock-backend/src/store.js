// localStorage-backed state for the Kiddash mock backend.
// One JSON blob under one key. Tabs stay in sync through the `storage` event,
// so a teacher tab and a parent tab can run the same pickup side by side.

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

export function createStore({ storage, key = STORAGE_KEY, scenario = 'teacher-start' } = {}) {
  const store = safeStorage(storage);
  const listeners = new Set();
  let state = null;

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
    state = buildSeed(scenario);
    write();
  }

  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('storage', (e) => {
      if (e.key !== key) return;
      const next = read();
      if (next) { state = next; emit(); }
    });
  }

  return {
    /** Current state. Treat as read-only; change it through `update`. */
    get: () => state,
    /** Run `fn(state)` to mutate, then save and notify subscribers. */
    update(fn) {
      const result = fn(state);
      write();
      emit();
      return result;
    },
    reset(nextScenario = 'teacher-start') {
      state = buildSeed(nextScenario);
      write();
      emit();
      return state;
    },
    clear() {
      store.removeItem(key);
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
