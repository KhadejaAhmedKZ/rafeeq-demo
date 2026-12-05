// Seizure diary store for the prototype. Entries live in memory while the app is open.
// Replace with API calls / local persistence later.
import { useSyncExternalStore } from 'react';
import { loadSaved, save } from './store';

export type OnsetState = 'awake' | 'asleep' | 'waking';
export type Side = 'left' | 'right' | 'both' | 'unsure';
export type SeizureType = 'tonic-clonic' | 'focal' | 'absence' | 'myoclonic' | 'atonic' | 'tonic' | 'unsure';
export type RescueOutcome = 'stopped' | 'not-stopped' | 'unsure';

export type DiaryEntry = {
  id: string;
  startedAt: string; // ISO date-time
  onset: OnsetState;
  video?: { uri: string; durationMs?: number | null };
  signs: string[];
  side?: Side;
  type: SeizureType;
  durationSec: number;
  cluster: boolean;
  triggers: string[];
  rescue: {
    given: boolean;
    med?: string;
    minutesAfterStart?: number;
    outcome?: RescueOutcome;
  };
  called998: boolean;
  interventions: string[]; // e.g. VNS magnet, recovery position
  recoveryMin: number;
  afterEffects: string[];
  fall: boolean;
  incontinent: boolean;
  injury: string; // '' = no injury
  observer: string;
  notes: string;
  source: 'caregiver' | 'phone';
};

// ---------- Option lists (lay wording first, clinical term second) ----------

export const ONSET_OPTIONS: { key: OnsetState; label: string; icon: string }[] = [
  { key: 'awake', label: 'Awake', icon: 'sun' },
  { key: 'asleep', label: 'Asleep', icon: 'moon' },
  { key: 'waking', label: 'Just woke up', icon: 'sunrise' },
];

// "During the seizure" checklist, following the Epilepsy Foundation seizure event diary.
export const SIGN_GROUPS: { title: string; items: { key: string; label: string }[]; single?: boolean }[] = [
  {
    title: 'Awareness', single: true,
    items: [
      { key: 'aware', label: 'Fully aware' },
      { key: 'confused', label: 'Confused' },
      { key: 'responds-voice', label: 'Responds to voice' },
      { key: 'unresponsive', label: 'Not responsive' },
    ],
  },
  {
    title: 'Face and eyes',
    items: [
      { key: 'staring', label: 'Staring' },
      { key: 'face-twitching', label: 'Twitching' },
      { key: 'eyes-rolling', label: 'Eyes rolling' },
      { key: 'eyes-blinking', label: 'Eyes blinking' },
    ],
  },
  {
    title: 'Head',
    items: [
      { key: 'head-drop', label: 'Sudden head drop' },
      { key: 'head-one-side', label: 'Turns to one side' },
      { key: 'head-side-to-side', label: 'Turns side to side' },
    ],
  },
  {
    title: 'Body stiffens',
    items: [
      { key: 'stiff-whole', label: 'Whole body' },
      { key: 'stiff-arms', label: 'Arms' },
      { key: 'stiff-legs', label: 'Legs' },
    ],
  },
  {
    title: 'Jerking movement',
    items: [
      { key: 'jerk-whole', label: 'Whole body' },
      { key: 'jerk-arms', label: 'Arms' },
      { key: 'jerk-legs', label: 'Legs' },
    ],
  },
  {
    title: 'Automatic movements',
    items: [
      { key: 'hands', label: 'Hand clapping / rubbing' },
      { key: 'lips', label: 'Lip smacking / chewing' },
      { key: 'wandering', label: 'Walking / wandering' },
      { key: 'running', label: 'Running' },
    ],
  },
  {
    title: 'Speech',
    items: [
      { key: 'talk-normal', label: 'Could talk normally' },
      { key: 'talk-unable', label: 'Unable to talk' },
      { key: 'talk-nonsense', label: 'Nonsense words' },
      { key: 'talk-mixing', label: 'Mixing up words' },
    ],
  },
  {
    title: 'Breathing and colour',
    items: [
      { key: 'blue-lips', label: 'Blue or grey lips' },
      { key: 'noisy-breathing', label: 'Noisy breathing' },
      { key: 'vomited', label: 'Vomited' },
    ],
  },
];

// Ask which side when one of these is ticked (one-sided signs help the neurologist localise).
export const SIDED_SIGNS = ['face-twitching', 'head-one-side', 'stiff-arms', 'stiff-legs', 'jerk-arms', 'jerk-legs'];

export const SIDE_OPTIONS: { key: Side; label: string }[] = [
  { key: 'left', label: 'Left side' },
  { key: 'right', label: 'Right side' },
  { key: 'both', label: 'Both sides' },
  { key: 'unsure', label: 'Not sure' },
];

export const TYPE_OPTIONS: { key: SeizureType; label: string; clinical: string }[] = [
  { key: 'tonic-clonic', label: 'Stiffening then jerking', clinical: 'Tonic-clonic' },
  { key: 'focal', label: 'One side or one part of the body', clinical: 'Focal' },
  { key: 'absence', label: 'Brief staring spell', clinical: 'Absence' },
  { key: 'myoclonic', label: 'Sudden quick jerks', clinical: 'Myoclonic' },
  { key: 'atonic', label: 'Sudden drop / went limp', clinical: 'Atonic' },
  { key: 'tonic', label: 'Stiffening only', clinical: 'Tonic' },
  { key: 'unsure', label: "I'm not sure", clinical: 'Unclassified' },
];

export const TRIGGER_OPTIONS: { key: string; label: string; icon: string }[] = [
  { key: 'missed-dose', label: 'Missed dose', icon: 'x-circle' },
  { key: 'poor-sleep', label: 'Poor sleep', icon: 'moon' },
  { key: 'illness', label: 'Fever or illness', icon: 'thermometer' },
  { key: 'screens', label: 'Flashing lights / screens', icon: 'monitor' },
  { key: 'stress', label: 'Stress or excitement', icon: 'zap' },
  { key: 'missed-meal', label: 'Skipped meal', icon: 'coffee' },
  { key: 'heat', label: 'Overheated', icon: 'sun' },
  { key: 'none', label: 'Nothing noticed', icon: 'help-circle' },
];

// "After the seizure", following the same diary.
export const AFTER_EFFECT_OPTIONS: { key: string; label: string }[] = [
  { key: 'aware', label: 'Fully aware' },
  { key: 'normal', label: 'Responds normally' },
  { key: 'confused', label: 'Confused' },
  { key: 'tired', label: 'Tired' },
  { key: 'asleep', label: 'Fell asleep' },
  { key: 'agitated', label: 'Agitated / irritable' },
  { key: 'headache', label: 'Headache' },
  { key: 'weakness', label: 'Weak arm or leg' },
];

export const INTERVENTION_OPTIONS: { key: string; label: string }[] = [
  { key: 'recovery-position', label: 'Put in recovery position' },
  { key: 'vns', label: 'VNS magnet swiped' },
  { key: 'oxygen', label: 'Oxygen given' },
];

// From Lina's care plan (placeholder)
export const carePlan = {
  rescueMed: 'Buccal midazolam',
  rescueDose: '5 mg',
  giveAfterMin: 5,
};

// ---------- Helpers ----------

export const labelFor = (list: { key: string; label: string }[], key: string) => list.find((o) => o.key === key)?.label ?? key;
export const typeInfo = (t: SeizureType) => TYPE_OPTIONS.find((o) => o.key === t)!;

export function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s} s`;
  return s === 0 ? `${m} min` : `${m} min ${s} s`;
}

export function formatDateTime(iso: string) {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return { day, time, full: `${day} · ${time}` };
}

/** A best guess from the signs ticked. The caregiver always confirms or overrides it. */
export function suggestType(signs: string[], side?: Side): SeizureType | null {
  const has = (...k: string[]) => k.some((x) => signs.includes(x));
  const stiff = has('stiff-whole', 'stiff-arms', 'stiff-legs');
  const jerk = has('jerk-whole', 'jerk-arms', 'jerk-legs');
  const oneSide = side === 'left' || side === 'right';
  if (has('stiff-whole') && has('jerk-whole')) return 'tonic-clonic';
  if ((stiff || jerk || has('face-twitching', 'head-one-side')) && oneSide) return 'focal';
  if (has('lips', 'hands', 'wandering') && has('confused', 'responds-voice', 'aware')) return 'focal';
  if (stiff && jerk) return 'tonic-clonic';
  if (has('staring') && !stiff && !jerk && !has('lips', 'hands')) return 'absence';
  if (has('head-drop')) return 'atonic';
  if (jerk && has('aware')) return 'myoclonic';
  if (stiff) return 'tonic';
  if (jerk) return 'tonic-clonic';
  return null;
}

// ---------- Store ----------

const seed: DiaryEntry[] = [
  { day: 27, h: 15, m: 40, sec: 80, rec: 11, onset: 'awake', triggers: ['missed-dose', 'poor-sleep'], source: 'phone' },
  { day: 20, h: 3, m: 10, sec: 120, rec: 16, onset: 'asleep', triggers: ['illness'], source: 'caregiver' },
  { day: 17, h: 2, m: 25, sec: 95, rec: 15, onset: 'asleep', triggers: ['poor-sleep'], source: 'phone' },
  { day: 12, h: 7, m: 5, sec: 60, rec: 12, onset: 'waking', triggers: [], source: 'caregiver' },
  { day: 9, h: 4, m: 50, sec: 170, rec: 20, onset: 'asleep', triggers: ['poor-sleep'], source: 'phone' },
  { day: 4, h: 20, m: 15, sec: 75, rec: 10, onset: 'awake', triggers: ['none'], source: 'phone' },
].map((e, i) => ({
  id: `seed-${i}`,
  startedAt: new Date(2026, 10, e.day, e.h, e.m).toISOString(),
  onset: e.onset as OnsetState,
  signs: ['unresponsive', 'eyes-rolling', 'stiff-whole', 'jerk-whole', 'talk-unable'],
  side: 'both' as Side,
  type: 'tonic-clonic' as SeizureType,
  durationSec: e.sec,
  cluster: false,
  triggers: e.triggers,
  rescue: { given: false },
  called998: false,
  interventions: ['recovery-position'],
  recoveryMin: e.rec,
  afterEffects: ['confused', 'tired', 'asleep'],
  fall: e.onset === 'awake',
  incontinent: false,
  injury: '',
  observer: e.source === 'phone' ? 'Sara (alerted by phone)' : 'Sara',
  notes: '',
  source: e.source as 'caregiver' | 'phone',
}));

let entries: DiaryEntry[] = loadSaved('diary', seed);
const listeners = new Set<() => void>();
const emit = () => { save('diary', entries); listeners.forEach((l) => l()); };

export const diary = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => { listeners.delete(l); };
  },
  getAll: () => entries,
  get: (id: string) => entries.find((e) => e.id === id),
  add(entry: Omit<DiaryEntry, 'id'>) {
    const id = `log-${Date.now()}`;
    entries = [{ ...entry, id }, ...entries].sort((a, b) => b.startedAt.localeCompare(a.startedAt));
    emit();
    return id;
  },
  remove(id: string) {
    entries = entries.filter((e) => e.id !== id);
    emit();
  },
};

export function useDiary() {
  return useSyncExternalStore(diary.subscribe, diary.getAll, diary.getAll);
}
