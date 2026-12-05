import { createStore, dateKey } from './store';

export type DoseStatus = 'taken' | 'late' | 'missed';
export type JournalEntry = {
  date: string; // YYYY-MM-DD
  mood: number; // 1–5
  sleepHours: number;
  sleepQuality: 'good' | 'ok' | 'poor';
  wokeAtNight: boolean;
  meds: { am?: DoseStatus; pm?: DoseStatus };
  triggers: string[];
  sideEffects: string[];
  activity: 'calm' | 'normal' | 'very-active';
  notes: string;
};

export const MOODS = [
  { v: 1, label: 'Very low', icon: 'emoticon-cry-outline' },
  { v: 2, label: 'Low', icon: 'emoticon-sad-outline' },
  { v: 3, label: 'Okay', icon: 'emoticon-neutral-outline' },
  { v: 4, label: 'Good', icon: 'emoticon-happy-outline' },
  { v: 5, label: 'Great', icon: 'emoticon-excited-outline' },
];

export const DAY_TRIGGERS = [
  { key: 'illness', label: 'Fever or illness', icon: 'thermometer' },
  { key: 'stress', label: 'Stress or upset', icon: 'zap' },
  { key: 'screens', label: 'Lots of screen time', icon: 'monitor' },
  { key: 'missed-meal', label: 'Skipped meal', icon: 'coffee' },
  { key: 'heat', label: 'Very hot day', icon: 'sun' },
  { key: 'late-night', label: 'Late bedtime', icon: 'moon' },
];

export const SIDE_EFFECTS = [
  { key: 'drowsy', label: 'Drowsy' },
  { key: 'irritable', label: 'Irritable / moody' },
  { key: 'dizzy', label: 'Dizzy' },
  { key: 'appetite', label: 'Poor appetite' },
  { key: 'headache', label: 'Headache' },
  { key: 'rash', label: 'Rash' },
];

export const ACTIVITY = [
  { key: 'calm' as const, label: 'Calm day' },
  { key: 'normal' as const, label: 'Normal' },
  { key: 'very-active' as const, label: 'Very active' },
];

// Last 6 days, matching the Insights sample data (sleep chart and 7-day dose grid).
const seedRows: [number, number, JournalEntry['sleepQuality'], DoseStatus, DoseStatus, number, string[], string[]][] = [
  [22, 10.3, 'good', 'taken', 'taken', 4, [], []],
  [23, 10.2, 'good', 'taken', 'taken', 5, [], []],
  [24, 9.8, 'good', 'taken', 'missed', 4, [], ['irritable']],
  [25, 8.2, 'poor', 'taken', 'taken', 3, ['late-night'], ['irritable']],
  [26, 10.0, 'good', 'taken', 'taken', 4, [], []],
  [27, 8.4, 'poor', 'missed', 'taken', 2, ['late-night', 'stress'], ['drowsy']],
];

const seed: Record<string, JournalEntry> = Object.fromEntries(
  seedRows.map(([day, sleep, q, am, pm, mood, trig, se]) => {
    const key = dateKey(new Date(2026, 10, day));
    return [key, {
      date: key, mood, sleepHours: sleep, sleepQuality: q, wokeAtNight: q === 'poor', meds: { am, pm },
      triggers: trig, sideEffects: se, activity: 'normal', notes: day === 27 ? 'Seizure in the afternoon after a short night. Forgot the morning dose because we were rushing to school.' : '',
    } as JournalEntry];
  }),
);

export const journalStore = createStore<Record<string, JournalEntry>>(seed, 'journal');

export const journal = {
  save(e: JournalEntry) { journalStore.set((m) => ({ ...m, [e.date]: e })); },
};

export function blankEntry(date: string): JournalEntry {
  return { date, mood: 0, sleepHours: 9.5, sleepQuality: 'good', wokeAtNight: false, meds: {}, triggers: [], sideEffects: [], activity: 'normal', notes: '' };
}
