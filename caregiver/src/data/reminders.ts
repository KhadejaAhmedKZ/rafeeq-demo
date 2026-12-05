import { createStore, dateKey, uid } from './store';
import { cancelReminder, scheduleReminder } from '../lib/notify';

export type ReminderKind = 'medication' | 'appointment' | 'refill' | 'other';
export type Repeat = 'daily' | 'days' | 'once';

export type Reminder = {
  id: string;
  kind: ReminderKind;
  title: string;
  detail: string; // dose, location, note…
  times: { h: number; m: number }[];
  repeat: Repeat;
  days: number[]; // 0 = Sunday … 6 = Saturday, when repeat === 'days'
  date?: string; // ISO, for 'once' (appointment, refill, one-off)
  remindBefore: number[]; // minutes before, for appointments
  enabled: boolean;
  notificationIds: string[];
};

export const KIND_INFO: Record<ReminderKind, { label: string; icon: string; set: 'feather' | 'mci'; color: string; bg: string }> = {
  medication: { label: 'Medication', icon: 'pill', set: 'mci', color: '#4A2672', bg: '#EADCF5' },
  appointment: { label: 'Appointment', icon: 'calendar', set: 'feather', color: '#276B3F', bg: '#E2F0E5' },
  refill: { label: 'Refill', icon: 'package', set: 'feather', color: '#8A5A00', bg: '#FBF0DA' },
  other: { label: 'Other', icon: 'bell', set: 'feather', color: '#6B3FA0', bg: '#F3EBF9' },
};

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const BEFORE_OPTIONS = [
  { key: 1440, label: '1 day before' },
  { key: 120, label: '2 hours before' },
  { key: 60, label: '1 hour before' },
  { key: 0, label: 'At the time' },
];

const d = (y: number, mo: number, day: number, h: number, m: number) => new Date(y, mo, day, h, m).toISOString();

const seed: Reminder[] = [
  { id: 'r-med', kind: 'medication', title: 'Levetiracetam', detail: '250 mg', times: [{ h: 8, m: 0 }, { h: 20, m: 0 }], repeat: 'daily', days: [], remindBefore: [], enabled: true, notificationIds: [] },
  { id: 'r-appt', kind: 'appointment', title: 'Dr. Aisha Hassan', detail: 'Neurology clinic · follow-up', times: [{ h: 10, m: 30 }], repeat: 'once', days: [], date: d(2026, 11, 10, 10, 30), remindBefore: [1440, 60], enabled: true, notificationIds: [] },
  { id: 'r-refill', kind: 'refill', title: 'Levetiracetam refill', detail: 'About 9 days left', times: [{ h: 9, m: 0 }], repeat: 'once', days: [], date: d(2026, 11, 3, 9, 0), remindBefore: [], enabled: true, notificationIds: [] },
  { id: 'r-bed', kind: 'other', title: 'Bedtime routine', detail: 'Aim for 9+ hours of sleep', times: [{ h: 20, m: 30 }], repeat: 'daily', days: [], remindBefore: [], enabled: true, notificationIds: [] },
];

export const remindersStore = createStore<Reminder[]>(seed, 'reminders');

// Doses marked taken / skipped, keyed `${reminderId}|${YYYY-MM-DD}|${h}:${m}`
export const doseStore = createStore<Record<string, 'taken' | 'skipped'>>({
  [`r-med|${dateKey(new Date())}|8:0`]: 'taken',
}, 'doses');

export const doseKey = (id: string, day: Date, t: { h: number; m: number }) => `${id}|${dateKey(day)}|${t.h}:${t.m}`;

async function withSchedule(r: Reminder): Promise<Reminder> {
  await cancelReminder(r.notificationIds);
  const ids = r.enabled ? await scheduleReminder(r) : [];
  return { ...r, notificationIds: ids };
}

export const reminders = {
  async save(r: Omit<Reminder, 'id' | 'notificationIds'> & { id?: string }) {
    const prev = r.id ? remindersStore.get().find((x) => x.id === r.id) : undefined;
    const full = await withSchedule({ ...r, id: r.id ?? uid('r'), notificationIds: prev?.notificationIds ?? [] } as Reminder);
    remindersStore.set((list) => (prev ? list.map((x) => (x.id === full.id ? full : x)) : [...list, full]));
    return full.id;
  },
  async toggle(id: string) {
    const r = remindersStore.get().find((x) => x.id === id);
    if (!r) return;
    const next = await withSchedule({ ...r, enabled: !r.enabled });
    remindersStore.set((list) => list.map((x) => (x.id === id ? next : x)));
  },
  async remove(id: string) {
    const r = remindersStore.get().find((x) => x.id === id);
    if (r) await cancelReminder(r.notificationIds);
    remindersStore.set((list) => list.filter((x) => x.id !== id));
  },
  /** Re-schedule everything (called once at start-up if permission was already granted). */
  async rescheduleAll() {
    const next = await Promise.all(remindersStore.get().map((r) => withSchedule({ ...r, notificationIds: [] })));
    remindersStore.set(next);
  },
};

export function occursOn(r: Reminder, day: Date) {
  if (!r.enabled) return false;
  if (r.repeat === 'daily') return true;
  if (r.repeat === 'days') return r.days.includes(day.getDay());
  return !!r.date && dateKey(new Date(r.date)) === dateKey(day);
}

export function describeSchedule(r: Reminder) {
  const t = r.times.map((x) => new Date(2000, 0, 1, x.h, x.m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })).join(' & ');
  if (r.repeat === 'daily') return `Every day · ${t}`;
  if (r.repeat === 'days') return `${r.days.length === 5 && !r.days.includes(0) && !r.days.includes(6) ? 'Weekdays' : r.days.map((x) => WEEKDAYS[x]).join(', ')} · ${t}`;
  if (!r.date) return t;
  return new Date(r.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ` · ${t}`;
}

/** The next upcoming appointment, for the Contact Doctor screen. */
export function nextAppointment(list: Reminder[]) {
  const now = Date.now();
  return list
    .filter((r) => r.kind === 'appointment' && r.date && new Date(r.date).getTime() > now)
    .sort((a, b) => a.date!.localeCompare(b.date!))[0];
}
