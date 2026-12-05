// WEB DEMO ONLY: links this app's care-team chat with the doctor dashboard (../doctor).
// Both apps are served from the same site, so they share one message list in localStorage.
// In the dashboard this family is the patient "Lina Saeed" (p-lina).
// - Messages Sara sends here (and questions Ask Rafeeq forwards) appear in the doctor's Messages.
// - Replies the doctor sends there appear here as messages from the doctor.
// Each app keeps its own sample conversation; only messages sent during the demo are shared.
import { Platform } from 'react-native';
import { messagesStore, type Message } from './messages';

export const LINK_KEY = 'rafeeq.link.p-lina.messages';
type LinkMessage = { id: string; from: 'caregiver' | 'doctor'; body: string; at: string; forwarded?: boolean };

function read(): LinkMessage[] {
  try { return JSON.parse(globalThis.localStorage?.getItem(LINK_KEY) ?? '[]'); } catch { return []; }
}
function write(list: LinkMessage[]) {
  try { globalThis.localStorage?.setItem(LINK_KEY, JSON.stringify(list)); } catch { /* storage blocked */ }
}

// Sample messages (m1…m4) stay local; messages created in the app have ids like "m-1733…".
const isNew = (m: Message) => m.id.includes('-');

function push() {
  const link = read();
  const known = new Set(link.map((m) => m.id));
  const out = messagesStore.get()
    .filter((m) => m.from === 'me' && isNew(m) && !known.has(m.id))
    .map((m): LinkMessage => ({ id: m.id, from: 'caregiver', body: m.text, at: m.at, ...(m.via === 'ask' ? { forwarded: true } : {}) }));
  if (out.length) write([...link, ...out]);
}

function pull() {
  const have = new Set(messagesStore.get().map((m) => m.id));
  const incoming = read().filter((m) => m.from === 'doctor' && !have.has(m.id));
  if (incoming.length) {
    messagesStore.set((l) => [...l, ...incoming.map((m): Message => ({ id: m.id, from: 'doctor', text: m.body, at: m.at }))]
      .sort((a, b) => a.at.localeCompare(b.at)));
  }
}

let started = false;
export function startDoctorLink() {
  if (started || Platform.OS !== 'web' || typeof window === 'undefined') return;
  started = true;
  pull();
  push();
  messagesStore.subscribe(push);
  window.addEventListener('storage', (e) => { if (e.key === LINK_KEY) pull(); });
  // Coming back to this tab after replying in the dashboard.
  window.addEventListener('focus', pull);
}
