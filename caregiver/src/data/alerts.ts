import { createStore } from './store';

export type AlertKind = 'detected' | 'seizure' | 'story' | 'video' | 'doctor' | 'dose' | 'message' | 'refill' | 'appointment' | 'monitoring';

export type AppAlert = {
  id: string;
  kind: AlertKind;
  title: string;
  body: string; // one short line for the list
  more?: string; // fuller explanation, shown on the alert's own page
  at: string; // ISO
  read: boolean;
  needsAction: boolean;
  resolved?: string; // what happened, once handled
  // detected-event details
  estSeconds?: number;
  confidence?: 'low' | 'medium' | 'high';
  // story companion details (NLP sentiment + keyword filter flagged it as Not Safe)
  childSaid?: string;
  concern?: string;
  companionReply?: string;
  // video safety details (frame-by-frame scan flagged unsafe flashing)
  videoTitle?: string;
  videoSource?: string;
  flashRate?: string;
  segments?: string;
  href?: string;
};

/** Which Rafeeq service sent the alert (matches the architecture's Notification/Emergency Support Service inputs). */
export const ALERT_SOURCE: Record<AlertKind, string> = {
  detected: 'Seizure detection',
  seizure: 'Seizure detection',
  story: 'Story Companion',
  doctor: 'Dr. Aisha',
  video: 'Video safety check',
  dose: 'Medication',
  refill: 'Medication',
  message: 'Care team',
  appointment: 'Appointments',
  monitoring: 'Monitoring',
};

export const CHILD_SAFETY: AlertKind[] = ['story', 'video'];

/** Tabs on the Alerts screen. */
export type AlertTab = 'all' | 'todo' | 'seizures' | 'doctor' | 'stories' | 'videos' | 'other';
export const ALERT_TABS: { key: AlertTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'todo', label: 'To do' },
  { key: 'seizures', label: 'Seizures' },
  { key: 'doctor', label: 'Doctor' },
  { key: 'stories', label: 'Stories' },
  { key: 'videos', label: 'Videos' },
  { key: 'other', label: 'Other' },
];
export const TAB_OF: Record<AlertKind, Exclude<AlertTab, 'all' | 'todo'>> = {
  detected: 'seizures', seizure: 'seizures',
  doctor: 'doctor', message: 'doctor', appointment: 'doctor',
  story: 'stories', video: 'videos',
  dose: 'other', refill: 'other', monitoring: 'other',
};
export const inTab = (a: AppAlert, tab: AlertTab) => tab === 'all' || (tab === 'todo' ? a.needsAction : TAB_OF[a.kind] === tab);
/** Order for alerts that need action: possible seizures first, then child safety, then the rest. */
export const URGENCY: Partial<Record<AlertKind, number>> = { detected: 0, seizure: 0, video: 1, story: 1, dose: 2 };
export const SEIZURE_KINDS: AlertKind[] = ['detected', 'seizure'];

export const ALERT_STYLE: Record<AlertKind, { icon: string; set: 'feather' | 'mci'; color: string; bg: string }> = {
  detected: { icon: 'smartphone', set: 'feather', color: '#B3261E', bg: '#FBE9E7' },
  story: { icon: 'message-circle', set: 'feather', color: '#6A3FB5', bg: '#F1EAFB' },
  doctor: { icon: 'stethoscope', set: 'mci', color: '#276B3F', bg: '#E2F0E5' },
  video: { icon: 'film', set: 'feather', color: '#C2410C', bg: '#FDEBDD' },
  seizure: { icon: 'activity', set: 'feather', color: '#B3261E', bg: '#FBE9E7' },
  dose: { icon: 'pill', set: 'mci', color: '#8A5A00', bg: '#FBF0DA' },
  message: { icon: 'message-circle', set: 'feather', color: '#4A2672', bg: '#EADCF5' },
  refill: { icon: 'package', set: 'feather', color: '#8A5A00', bg: '#FBF0DA' },
  appointment: { icon: 'calendar', set: 'feather', color: '#276B3F', bg: '#E2F0E5' },
  monitoring: { icon: 'battery', set: 'feather', color: '#6B6080', bg: '#F3EBF9' },
};

const t = (day: number, h: number, m: number) => new Date(2026, 10, day, h, m).toISOString();
const today = new Date();
const yesterdayAt = (h: number, m: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1, h, m).toISOString();
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();

const seed: AppAlert[] = [
  {
    id: 'a-detect', kind: 'detected', title: 'Possible seizure during sleep',
    body: 'About 40 seconds. Was it a seizure?',
    more: 'The bedroom phone picked up rhythmic movement and breathing changes, and it passed the confidence check.',
    at: t(26, 2, 14), read: false, needsAction: true, estSeconds: 40, confidence: 'medium',
  },
  {
    id: 'a-video', kind: 'video', title: 'Video may trigger a seizure',
    body: 'Fast flashing found. Blocked for now.',
    more: 'Lina added this video, and the safety check found flashing that could trigger a seizure.',
    at: ago(95), read: false, needsAction: true,
    videoTitle: 'Rainbow Dance Party Lights', videoSource: 'youtube.com', flashRate: 'About 9 flashes per second', segments: '0:42–0:58 and 2:10–2:31',
  },
  {
    id: 'a-story', kind: 'story', title: 'Story request flagged',
    body: 'Something Lina said sounded sad.',
    at: ago(260), read: false, needsAction: true,
    childSaid: 'Make a story about a girl that everyone at school hates and nobody plays with her',
    concern: 'Sad or lonely feelings, possible bullying',
    companionReply: 'Told a gentle story about making a new friend, and suggested Lina talk to you.',
  },
  {
    id: 'a-dose', kind: 'dose', title: 'Evening dose not marked',
    body: 'Was yesterday’s 8:00 PM dose given?',
    at: yesterdayAt(20, 30), read: false, needsAction: true,
  },
  {
    id: 'a-doc-reply', kind: 'doctor', title: 'Dr. Aisha replied',
    body: 'New prescription sent to the pharmacy.',
    at: ago(40), read: false, needsAction: false, href: '/contact-doctor',
  },
  {
    id: 'a-doc-review', kind: 'doctor', title: 'Dr. Aisha reviewed a seizure',
    body: 'She added a note to Friday’s seizure.',
    at: ago(60 * 20), read: true, needsAction: false, href: '/seizure-diary',
  },
  {
    id: 'a-seizure', kind: 'seizure', title: 'Seizure logged',
    body: 'Friday 3:40 PM · 1 min 20 s',
    at: t(27, 15, 41), read: true, needsAction: false, href: '/seizure-diary',
  },
  {
    id: 'a-battery', kind: 'monitoring', title: 'Monitoring phone battery low',
    body: 'Keep the bedroom phone plugged in at night.',
    at: t(25, 5, 30), read: true, needsAction: false, href: '/settings/monitoring',
  },
  {
    id: 'a-appt', kind: 'appointment', title: 'Upcoming visit',
    body: 'Thu 10 Dec, 10:30 AM with Dr. Aisha',
    at: t(24, 10, 0), read: true, needsAction: false, href: '/reminders',
  },
];

export const alertsStore = createStore<AppAlert[]>(seed, 'alerts');

export const alerts = {
  markRead(id: string) { alertsStore.set((l) => l.map((a) => (a.id === id ? { ...a, read: true } : a))); },
  markAllRead() { alertsStore.set((l) => l.map((a) => ({ ...a, read: true }))); },
  resolve(id: string, resolved: string) { alertsStore.set((l) => l.map((a) => (a.id === id ? { ...a, read: true, needsAction: false, resolved } : a))); },
};

export const unreadCount = (l: AppAlert[]) => l.filter((a) => !a.read).length;
