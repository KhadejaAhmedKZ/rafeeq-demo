/**
 * WEB DEMO ONLY: links the dashboard with the caregiver app (../caregiver).
 * Both apps are served from the same site, so they share one message list in
 * localStorage. The caregiver app's family is shown here as "Lina Saeed".
 * Each app keeps its own sample conversation; only messages sent during the
 * demo are shared.
 */
export const LINKED_PATIENT = "p-lina";
const KEY = "rafeeq.link.p-lina.messages";

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

/** Same clock as the demo store: the demo date with the real time of day. */
function demoStamp(iso) {
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, "0");
  return `2026-11-30T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Caregiver messages in the dashboard's format. */
export function readLink() {
  return read()
    .filter((m) => m.from === "caregiver")
    .map((m) => ({
      id: m.id,
      from: "caregiver",
      sentAt: demoStamp(m.at),
      body: m.body,
      ...(m.forwarded ? { forwarded: true } : {}),
    }));
}

/** A doctor reply, for the caregiver app to show. */
export function writeLinkedReply(id, body) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...read(), { id, from: "doctor", body, at: new Date().toISOString() }]));
  } catch {
    // Storage blocked: the reply stays in the dashboard only.
  }
}

/** Calls onChange when the caregiver app (in another tab) sends a message. */
export function watchLink(onChange) {
  const onStorage = (e) => {
    if (e.key === KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("focus", onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("focus", onChange);
  };
}
