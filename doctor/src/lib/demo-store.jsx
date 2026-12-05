/**
 * MOCK data store. Holds the demo clinic in memory so actions work during a
 * demo (classify an event, send a message, add a patient, verify a doctor).
 * Everything resets when the page reloads. The real version replaces these
 * functions with API calls; the screens call the same names.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";

import { LINKED_PATIENT, readLink, writeLinkedReply, watchLink } from "@/lib/caregiver-link";

import { useSession } from "@/lib/session";
import { buildPatient, createDemoState } from "@/mocks/demo-clinic";

const StoreContext = createContext(null);

function stamp() {
  // The demo's clock: today's demo date with the real time of day.
  const now = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `2026-11-30T${p(now.getHours())}:${p(now.getMinutes())}`;
}

function withAudit(state, actor, action, details) {
  const entry = {
    id: `audit-${state.audit.length}-${Date.now()}`,
    at: stamp(),
    user: actor,
    action,
    details,
  };
  return { ...state, audit: [entry, ...state.audit] };
}

function updatePatient(state, childId, change) {
  return { ...state, patients: state.patients.map((p) => (p.id === childId ? change(p) : p)) };
}

function reducer(state, action) {
  switch (action.type) {
    case "classify": {
      const { childId, eventId, seizureType, actor, label } = action;
      const next = updatePatient(state, childId, (p) => ({
        ...p,
        events: p.events.map((e) =>
          e.id === eventId
            ? {
                ...e,
                seizureType,
                // A doctor's decision settles events the caregiver never answered.
                status: seizureType === "not_epileptic" ? "dismissed" : "confirmed",
                classifiedAt: stamp(),
              }
            : e,
        ),
      }));
      const patient = state.patients.find((p) => p.id === childId);
      return withAudit(next, actor, "classify_event", `${patient.name.en} · ${label}`);
    }
    case "send": {
      const { childId, body } = action;
      return updatePatient(state, childId, (p) => ({
        ...p,
        messages: [
          ...p.messages,
          { id: action.id ?? `msg-${Date.now()}`, from: "doctor", sentAt: stamp(), body },
        ],
        doctorLastReadAt: stamp(),
      }));
    }
    case "linked": {
      // Web demo: messages from the caregiver app (see lib/caregiver-link.js).
      const patient = state.patients.find((p) => p.id === LINKED_PATIENT);
      if (!patient) return state;
      const have = new Set(patient.messages.map((m) => m.id));
      const add = action.messages.filter((m) => !have.has(m.id));
      if (!add.length) return state;
      return updatePatient(state, LINKED_PATIENT, (p) => ({
        ...p,
        messages: [...p.messages, ...add].sort((a, b) => a.sentAt.localeCompare(b.sentAt)),
      }));
    }
    case "markRead":
      return updatePatient(state, action.childId, (p) => ({ ...p, doctorLastReadAt: stamp() }));
    case "addPatient": {
      const { code, actor } = action;
      const patient = buildPatient(state.shareCodes[code].patient);
      const next = {
        ...state,
        patients: [...state.patients, patient],
        shareCodes: { ...state.shareCodes, [code]: { status: "used" } },
      };
      return withAudit(next, actor, "add_patient", `${patient.name.en} · share code`);
    }
    case "decide": {
      const { id, status, actor } = action;
      const app = state.applications.find((a) => a.id === id);
      const next = {
        ...state,
        applications: state.applications.map((a) =>
          a.id === id ? { ...a, status, decidedAt: stamp() } : a,
        ),
      };
      return withAudit(
        next,
        actor,
        status === "verified" ? "verify_neurologist" : "reject_neurologist",
        app.name.en,
      );
    }
    case "audit":
      return withAudit(state, action.actor, action.action, action.details);
    default:
      return state;
  }
}

export function DemoStoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, createDemoState);
  const { user } = useSession();
  const actor = user?.name.en ?? "System";

  const classifyEvent = useCallback(
    (childId, eventId, seizureType, label) =>
      dispatch({ type: "classify", childId, eventId, seizureType, label, actor }),
    [actor],
  );
  const sendMessage = useCallback((childId, body) => {
    const id = `msg-${Date.now()}`;
    dispatch({ type: "send", childId, body, id });
    if (childId === LINKED_PATIENT) writeLinkedReply(id, body); // web demo: also show it in the caregiver app
  }, []);

  // Web demo: pick up messages sent from the caregiver app, now and whenever they change.
  useEffect(() => {
    const load = () => dispatch({ type: "linked", messages: readLink() });
    load();
    return watchLink(load);
  }, []);
  const markRead = useCallback((childId) => dispatch({ type: "markRead", childId }), []);
  const decideApplication = useCallback(
    (id, status) => dispatch({ type: "decide", id, status, actor }),
    [actor],
  );
  const logAudit = useCallback(
    (action, details) => dispatch({ type: "audit", action, details, actor }),
    [actor],
  );

  /** Checks a caregiver's share code. Returns { ok, patientId } or { ok: false, error }. */
  const addPatientByCode = useCallback(
    (raw) => {
      const code = raw.trim().toUpperCase();
      const entry = state.shareCodes[code];
      if (!entry) return { ok: false, error: "add.error.invalid" };
      if (entry.status === "expired") return { ok: false, error: "add.error.expired" };
      if (entry.status === "used") return { ok: false, error: "add.error.used" };
      dispatch({ type: "addPatient", code, actor });
      return { ok: true, patientId: entry.patient.id };
    },
    [state.shareCodes, actor],
  );

  const value = useMemo(
    () => ({
      ...state,
      getPatient: (id) => state.patients.find((p) => p.id === id),
      classifyEvent,
      sendMessage,
      markRead,
      addPatientByCode,
      decideApplication,
      logAudit,
    }),
    [state, classifyEvent, sendMessage, markRead, addPatientByCode, decideApplication, logAudit],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useDemoStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useDemoStore must be used inside DemoStoreProvider");
  return ctx;
}
