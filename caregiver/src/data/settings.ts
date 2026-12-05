import { createStore } from './store';

export const profileStore = createStore({
  name: 'Sara',
  fullName: 'Sara Al Mansoori',
  relation: "Lina's mother",
  phone: '+971 50 123 4567',
  email: 'sara@example.com',
}, 'profile');

export const childStore = createStore({
  name: 'Lina',
  dob: '14 March 2019',
  age: 7,
  diagnosis: 'Epilepsy with generalized tonic-clonic seizures',
  diagnosedOn: 'January 2025',
  weightKg: 23,
  allergies: 'None known',
  dailyMeds: 'Levetiracetam 250 mg, twice a day (8 AM, 8 PM)',
  rescuePlan: 'Buccal midazolam 5 mg if a seizure lasts 5 minutes or more. Call 998 after giving it.',
  school: 'Grade 2 · school nurse has a copy of the care plan',
}, 'child');

export type TeamMember = { id: string; name: string; role: string; access: 'full' | 'view' | 'alerts'; phone?: string; you?: boolean };

export const teamStore = createStore<TeamMember[]>([
  { id: 't1', name: 'Sara Al Mansoori', role: 'Mother · main caregiver', access: 'full', you: true },
  { id: 't2', name: 'Khalid Al Mansoori', role: 'Father', access: 'full', phone: '+971 50 765 4321' },
  { id: 't3', name: 'Dr. Aisha Hassan', role: 'Pediatric Neurologist', access: 'view' },
  { id: 't4', name: 'Ms. Noura (school nurse)', role: 'School', access: 'alerts' },
], 'team');

export const ACCESS_LABEL = { full: 'Full access', view: 'Can view records', alerts: 'Gets alerts only' };

export const settingsStore = createStore({
  monitoringOn: true,
  nightMode: true,
  nightFrom: { h: 20, m: 30 },
  nightTo: { h: 7, m: 0 },
  sensitivity: 'balanced' as 'fewer' | 'balanced' | 'more',
  push: true,
  sms: true,
  call: true,
  escalateAfterMin: 1,
  language: 'en' as 'en' | 'ar',
  twoStep: true,
  twoStepMethod: 'sms' as 'sms' | 'app',
  shareWithTeam: true,
  shareVideos: true,
  researchUse: false,
  keepVideosMonths: 12,
  signedIn: true,
}, 'settings');

export type Settings = ReturnType<typeof settingsStore.get>;
export const updateSettings = (patch: Partial<Settings>) => settingsStore.set((s) => ({ ...s, ...patch }));
