/**
 * Pure helpers that turn a patient's records into what the screens show:
 * summary numbers, weekly trends, the timeline and the review queue.
 * They work the same whether the data comes from the demo store or the API.
 */
import { DEMO_TODAY, dayKey, parseLocal } from "@/mocks/demo-clinic";

export const PERIOD_OPTIONS = [30, 90];

export function today() {
  return parseLocal(DEMO_TODAY);
}

export function periodStart(days) {
  const start = today();
  start.setDate(start.getDate() - (days - 1));
  return start;
}

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function within(value, from, to) {
  const key = value.slice(0, 10);
  return key >= dayKey(from) && key <= dayKey(to);
}

/** A confirmed event that the doctor has not ruled out counts as a seizure. */
export function isSeizure(event) {
  return event.status === "confirmed" && event.seizureType !== "not_epileptic";
}

/** Waiting for the neurologist: confirmed but not classified, or never answered by the caregiver. */
export function needsReview(event) {
  return (event.status === "confirmed" && !event.seizureType) || event.status === "suspected";
}

export function lastSeizure(patient) {
  return patient.events.filter(isSeizure).sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];
}

function adherenceOf(logs) {
  if (logs.length === 0) return null;
  const taken = logs.filter((l) => l.taken).length;
  return Math.round((taken / logs.length) * 100);
}

export function patientSummary(patient, days) {
  const from = periodStart(days);
  const to = today();
  const seizures = patient.events.filter((e) => isSeizure(e) && within(e.startedAt, from, to));
  const previous =
    days === 90
      ? patient.previousPeriodSeizures
      : patient.events.filter(
          (e) => isSeizure(e) && within(e.startedAt, addDays(from, -days), addDays(from, -1)),
        ).length;
  const doses = patient.medicationLogs.filter((l) => within(l.logDate, from, to));
  const sleep = patient.sleepLogs.filter((l) => within(l.logDate, from, to));
  const avgSleep = sleep.length
    ? Math.round((sleep.reduce((sum, l) => sum + l.hours, 0) / sleep.length) * 10) / 10
    : null;
  return {
    seizures: seizures.length,
    previous,
    toReview: patient.events.filter(needsReview).length,
    adherence: adherenceOf(doses),
    missedDoses: doses.filter((l) => !l.taken).length,
    avgSleep,
    shortNights: sleep.filter((l) => l.hours < 7).length,
    auras: patient.auras.filter((a) => within(a.openedAt, from, to)).length,
    aurasWithBreathing: patient.auras.filter(
      (a) => within(a.openedAt, from, to) && a.breathingCompleted,
    ).length,
    lastSeizure: lastSeizure(patient),
  };
}

/** Weekly buckets from the start of the period, oldest first. */
export function weeklyTrend(patient, days) {
  const start = periodStart(days);
  const end = today();
  const weeks = [];
  for (let from = start; from <= end; from = addDays(from, 7)) {
    const to = addDays(from, 6) > end ? end : addDays(from, 6);
    const doses = patient.medicationLogs.filter((l) => within(l.logDate, from, to));
    const sleep = patient.sleepLogs.filter((l) => within(l.logDate, from, to));
    weeks.push({
      start: dayKey(from),
      seizures: patient.events.filter((e) => isSeizure(e) && within(e.startedAt, from, to)).length,
      adherence: adherenceOf(doses),
      missed: doses.filter((l) => !l.taken).length,
      avgSleep: sleep.length
        ? Math.round((sleep.reduce((s, l) => s + l.hours, 0) / sleep.length) * 10) / 10
        : null,
    });
  }
  return weeks;
}

export const TIMELINE_FILTERS = ["all", "seizures", "aura", "medication", "sleep", "diary"];

/**
 * One continuous timeline (CDFR-01), grouped by day, newest first.
 * "all" shows the key events: seizures, auras, diary entries, missed doses
 * and short nights. The medication and sleep filters show every day.
 * Returns [{ day: "2026-11-28", items: [...] }].
 */
export function timeline(patient, days, filter = "all") {
  const from = periodStart(days);
  const to = today();
  const items = [];
  const want = (kind) => filter === "all" || filter === kind;

  if (want("seizures")) {
    for (const e of patient.events) {
      if (within(e.startedAt, from, to))
        items.push({ kind: "seizures", at: e.startedAt, event: e });
    }
  }
  if (want("aura")) {
    for (const a of patient.auras) {
      if (within(a.openedAt, from, to)) items.push({ kind: "aura", at: a.openedAt, aura: a });
    }
  }
  if (want("diary")) {
    for (const d of patient.diary) {
      if (within(d.occurredAt, from, to)) items.push({ kind: "diary", at: d.occurredAt, entry: d });
    }
  }
  if (want("medication")) {
    for (const med of patient.medications) {
      const byDay = new Map();
      for (const log of patient.medicationLogs) {
        if (log.medicationId !== med.id || !within(log.logDate, from, to)) continue;
        if (!byDay.has(log.logDate)) byDay.set(log.logDate, []);
        byDay.get(log.logDate).push(log);
      }
      for (const [day, logs] of byDay) {
        const missed = logs.filter((l) => !l.taken);
        if (filter === "all" && missed.length === 0) continue;
        const time = (missed[0] ?? logs[logs.length - 1]).dose;
        items.push({ kind: "medication", at: `${day}T${time}`, medication: med, logs, missed });
      }
    }
  }
  if (want("sleep")) {
    for (const log of patient.sleepLogs) {
      if (filter === "all" && log.hours >= 7) continue;
      if (within(log.logDate, from, to))
        items.push({ kind: "sleep", at: `${log.logDate}T07:00`, log });
    }
  }

  items.sort((a, b) => b.at.localeCompare(a.at));
  const groups = [];
  for (const item of items) {
    const day = item.at.slice(0, 10);
    if (groups.at(-1)?.day !== day) groups.push({ day, items: [] });
    groups.at(-1).items.push(item);
  }
  return groups;
}

/** Every event waiting for the neurologist, across all their patients, newest first. */
export function reviewQueue(patients) {
  return patients
    .flatMap((p) => p.events.filter(needsReview).map((event) => ({ patient: p, event })))
    .sort((a, b) => b.event.startedAt.localeCompare(a.event.startedAt));
}

export function unreadCount(patient) {
  return patient.messages.filter(
    (m) =>
      m.from === "caregiver" && (!patient.doctorLastReadAt || m.sentAt > patient.doctorLastReadAt),
  ).length;
}

export function findEvent(patient, eventId) {
  return patient?.events.find((e) => e.id === eventId);
}
