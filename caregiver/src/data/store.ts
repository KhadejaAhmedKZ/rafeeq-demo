// Tiny store with a React hook.
// Web demo: stores given a key are also saved in the browser (localStorage), so progress survives a refresh.
import { useSyncExternalStore } from 'react';

const PREFIX = 'rafeeq.caregiver.';
export function loadSaved<T>(key: string | undefined, fallback: T): T {
  if (!key) return fallback;
  try {
    const raw = globalThis.localStorage?.getItem(PREFIX + key);
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}
export function save(key: string | undefined, value: unknown) {
  if (!key) return;
  try { globalThis.localStorage?.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* storage blocked: keep in memory */ }
}

export function createStore<T>(initial: T, key?: string) {
  let value = loadSaved(key, initial);
  const listeners = new Set<() => void>();
  const get = () => value;
  const set = (next: T | ((prev: T) => T)) => {
    value = typeof next === 'function' ? (next as (p: T) => T)(value) : next;
    save(key, value);
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => { listeners.delete(l); };
  };
  const use = () => useSyncExternalStore(subscribe, get, get);
  return { get, set, subscribe, use };
}

export const uid = (prefix: string) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

export function dateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function fmtTime(h: number, m: number) {
  const ampm = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${ampm}`;
}
