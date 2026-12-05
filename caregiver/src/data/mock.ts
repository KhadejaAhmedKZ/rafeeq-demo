// Mock data for the Rafeeq caregiver app. Replace with API calls later.

export const caregiver = {
  name: 'Sara',
  initial: 'S',
  role: "Caregiver · Lina's mother",
  unreadAlerts: 2,
};

export const child = {
  name: 'Lina',
  age: 7,
  monitoring: { active: true, lastCheck: '2 min ago' },
};

export const homeStats = {
  seizuresThisWeek: 1,
  seizuresChange: { direction: 'down' as const, value: '50%' },
  adherence: 93,
  adherenceChange: { direction: 'up' as const, value: '2%' },
  avgSleepHours: 9.5,
  sleepChange: { direction: 'up' as const, value: '0.4 h' },
  rescueUsesThisWeek: 0,
  rescueChange: { direction: 'down' as const, value: '1 fewer' },
};

export const nextMedication = {
  name: 'Levetiracetam',
  dose: '250 mg',
  time: 'Today · 8:00 PM',
};

export type QuickAction = {
  key: string;
  label: string;
  icon: { set: 'feather' | 'mci'; name: string };
  href: string;
};

export const homeQuickActions: QuickAction[] = [
  { key: 'log', label: 'Log\nSeizure', icon: { set: 'feather', name: 'activity' }, href: '/seizure-diary/new' },
  { key: 'doctor', label: 'Contact\nDoctor', icon: { set: 'mci', name: 'stethoscope' }, href: '/contact-doctor' },
  { key: 'reminders', label: 'Add\nReminders', icon: { set: 'mci', name: 'bell-plus-outline' }, href: '/reminders/new' },
  { key: 'journal', label: 'Daily\nJournal', icon: { set: 'feather', name: 'book-open' }, href: '/journal' },
];

// ---------- Insights ----------
// Daily seizure counts for the last 28 days (Nov 1 – Nov 28). Weekly totals: 1, 2, 2, 1.
const seizureDates: Record<number, number> = { 4: 1, 9: 1, 12: 1, 17: 1, 20: 1, 27: 1 };
const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const seizureDays = Array.from({ length: 28 }, (_, i) => {
  const day = i + 1;
  const wd = weekday[new Date(2026, 10, day).getDay()];
  return {
    date: `${wd}, Nov ${day}`,
    label: day === 28 ? 'Today' : [1, 8, 15, 22].includes(day) ? `Nov ${day}` : '',
    count: seizureDates[day] ?? 0,
  };
});

// Each seizure in the last 4 weeks (durations average 1 min 40 s, recovery averages 14 min)
export const seizureEvents = [
  { date: 'Nov 4', seconds: 75, recoveryMin: 10, byPhone: true },
  { date: 'Nov 9', seconds: 170, recoveryMin: 20, byPhone: true },
  { date: 'Nov 12', seconds: 60, recoveryMin: 12, byPhone: false },
  { date: 'Nov 17', seconds: 95, recoveryMin: 15, byPhone: true },
  { date: 'Nov 20', seconds: 120, recoveryMin: 16, byPhone: false },
  { date: 'Nov 27', seconds: 80, recoveryMin: 11, byPhone: true },
];
export const RESCUE_THRESHOLD_SEC = 300;

// When seizures were reported (last 4 weeks, 6 seizures)
export const seizureTimeOfDay = [
  { label: 'Night', sub: '12 AM – 6 AM', value: 3, color: '#4A2672' },
  { label: 'Morning', sub: '6 AM – 12 PM', value: 2, color: '#8A63BF' },
  { label: 'Afternoon', sub: '12 PM – 6 PM', value: 0, color: '#C9AEE6' },
  { label: 'Evening', sub: '6 PM – 12 AM', value: 1, color: '#E3B85C' },
];

export const seizureSummary = {
  total: 6,
  period: 'Last 4 weeks',
  avgDuration: '1 min 40 s',
  avgRecovery: '14 min',
  previousPeriodTotal: 9,
  detectedByPhone: 4,
  pendingReview: 1,
};

export const medication = {
  name: 'Levetiracetam',
  dose: '250 mg · twice a day',
  adherence: 93,
  change: '+2% vs last month',
  missedThisMonth: 4,
  taken: 51,
  scheduled: 55,
  lastMonth: 91,
  byTime: [
    { label: 'Morning', taken: 27, scheduled: 28 },
    { label: 'Evening', taken: 24, scheduled: 27 },
  ],
  supplyDays: 30,
  daysLeft: 9,
  refillBy: 'Dec 5',
  // last 7 days: [morning, evening]
  week: [
    { day: 'S', am: true, pm: true },
    { day: 'M', am: true, pm: true },
    { day: 'T', am: true, pm: false },
    { day: 'W', am: true, pm: true },
    { day: 'T', am: true, pm: true },
    { day: 'F', am: false, pm: true },
    { day: 'S', am: true, pm: null },
  ] as { day: string; am: boolean; pm: boolean | null }[],
};

// Last 7 nights (Sat Nov 21 – Fri Nov 27). seizureNext = a seizure happened the following day.
export const sleepWeek = [
  { day: 'S', hours: 10.3 },
  { day: 'S', hours: 10.2 },
  { day: 'M', hours: 9.8 },
  { day: 'T', hours: 8.2 },
  { day: 'W', hours: 10.0 },
  { day: 'T', hours: 8.4, seizureNext: true },
  { day: 'F', hours: 9.9 },
] as { day: string; hours: number; seizureNext?: boolean }[];

// Last 4 weeks: how often a seizure followed short vs. full nights
export const sleepVsSeizures = {
  short: { nights: 6, withSeizure: 3 },  // under 9 h
  full: { nights: 22, withSeizure: 3 },  // 9 h or more
};

export const triggers = [
  { label: 'Poor sleep', count: 3, icon: 'moon' },
  { label: 'Missed dose', count: 1, icon: 'pill' },
  { label: 'Fever or illness', count: 1, icon: 'thermometer' },
  { label: 'No trigger logged', count: 1, icon: 'help-circle' },
];

export type InsightTone = 'good' | 'attention' | 'info';
export type Insight = {
  id: string;
  tone: InsightTone;
  icon: string; // Feather icon name
  title: string;
  detail: string;
  action?: { label: string; href: string };
  ai?: boolean;
};

export const keyInsights: Record<'seizures' | 'medication' | 'trends', Insight[]> = {
  seizures: [
    {
      id: 'fewer', tone: 'good', icon: 'trending-down',
      title: '33% fewer seizures than last month',
      detail: '6 seizures in the last 4 weeks, down from 9 the 4 weeks before.',
    },
    {
      id: 'night', tone: 'attention', icon: 'moon', ai: true,
      title: 'Half of seizures happen at night',
      detail: '3 of 6 were between 12 AM and 6 AM. Keep night monitoring on and the phone placed where it can see Lina.',
      action: { label: 'Check monitoring', href: '/settings/monitoring' },
    },
    {
      id: 'duration', tone: 'info', icon: 'clock',
      title: 'All seizures stopped on their own',
      detail: 'Longest was 2 min 50 s; none needed rescue medicine. Follow the care plan if one lasts 5 minutes or longer.',
      action: { label: 'Review rescue plan', href: '/first-aid' },
    },
  ],
  medication: [
    {
      id: 'missed', tone: 'attention', icon: 'alert-circle',
      title: '2 doses missed this week',
      detail: 'Tuesday evening and Friday morning. A reminder 15 minutes before each dose can help.',
      action: { label: 'Add reminder', href: '/reminders/new?kind=medication' },
    },
    {
      id: 'link', tone: 'info', icon: 'link', ai: true,
      title: 'Missed doses and seizures',
      detail: "Friday's seizure came the same day as the missed morning dose.",
    },
    {
      id: 'refill', tone: 'attention', icon: 'package',
      title: 'About 9 days of medicine left',
      detail: 'Request a refill by Dec 5 so Lina does not run out.',
      action: { label: 'Ask Dr. Aisha for a refill', href: '/contact-doctor?topic=refill' },
    },
  ],
  trends: [
    {
      id: 'sleep', tone: 'attention', icon: 'moon', ai: true,
      title: 'Short sleep comes before most seizures',
      detail: "3 of Lina's last 5 seizures followed nights with less than 9 hours of sleep. Tuesday and Thursday nights were under 9 h this week.",
    },
    {
      id: 'bedtime', tone: 'info', icon: 'sunset',
      title: 'Keep bedtime steady',
      detail: 'Aim for at least 9 hours, with the same bedtime on weekends too.',
      action: { label: 'Set bedtime reminder', href: '/reminders/new?kind=other&title=Bedtime%20routine' },
    },
    {
      id: 'triggers', tone: 'good', icon: 'check-circle',
      title: 'Only 1 seizure linked to illness',
      detail: 'Log fevers in the Daily Journal so patterns stay visible to Dr. Aisha.',
      action: { label: 'Open journal', href: '/journal' },
    },
  ],
};

// ---------- Learn ----------
export const trainingProgress = {
  percent: 42,
  requiredDone: 2,
  requiredTotal: 6,
  continueTitle: 'Module 03',
};

export type ModuleState = 'done' | 'progress' | 'new';

// `kb` = the knowledge-base topic folders each module is built from (knowledge_base/processed/<topic>).
export const requiredModules: { id: string; num: string; title: string; minutes: number; state: ModuleState; progress?: number; kb: string[] }[] = [
  { id: 'understanding-epilepsy', num: '01', title: 'Introduction to Epilepsy and Seizure Types', minutes: 12, state: 'done', kb: ['epilepsy_basics', 'seizure_types'] },
  { id: 'first-aid', num: '02', title: 'Seizure First Aid and Emergency Response', minutes: 10, state: 'done', kb: ['first_aid', 'emergency'] },
  { id: 'rescue-plan', num: '03', title: 'Rescue Medication and Seizure Action Plans', minutes: 10, state: 'progress', progress: 0.5, kb: ['rescue_medication', 'seizure_action_plan'] },
  { id: 'daily-medicine', num: '04', title: 'Daily Medication and Adherence', minutes: 8, state: 'new', kb: ['daily_medication'] },
  { id: 'triggers', num: '05', title: 'Identifying Seizure Triggers', minutes: 8, state: 'new', kb: ['triggers'] },
  { id: 'night-safety', num: '06', title: 'Sleep Safety and SUDEP Awareness', minutes: 10, state: 'new', kb: ['sudep_safety', 'sleep_nocturnal'] },
];

export type TopicArtKind = 'school' | 'development' | 'care' | 'syndromes' | 'tests' | 'treatments' | 'ramadan';

export const moreTopics: { id: string; title: string; minutes: number; image: TopicArtKind; kb: string[] }[] = [
  { id: 'school-life', title: 'School and Daily Living', minutes: 10, image: 'school', kb: ['school_daily_life'] },
  { id: 'learning-feelings', title: 'Development, Learning and Mental Health', minutes: 10, image: 'development', kb: ['development_mental_health'] },
  { id: 'self-care', title: 'Caregiver Wellbeing', minutes: 8, image: 'care', kb: ['caregiver_wellbeing'] },
  { id: 'syndromes', title: 'Childhood Epilepsy Syndromes', minutes: 10, image: 'syndromes', kb: ['childhood_syndromes'] },
  { id: 'tests', title: 'Diagnostic Tests and Procedures', minutes: 8, image: 'tests', kb: ['tests_procedures'] },
  { id: 'other-treatments', title: 'Additional Treatment Options', minutes: 8, image: 'treatments', kb: ['other_treatments'] },
  { id: 'ramadan', title: 'Cultural Considerations and Ramadan', minutes: 6, image: 'ramadan', kb: ['culture_ramadan'] },
];

export const scenarios = [
  { id: 'school', num: '01', title: 'A seizure happens at school.', question: 'What should the caregiver do first?', steps: 4, minutes: 3, done: false, icon: 'home' },
  { id: 'public', num: '02', title: 'In public', question: '', steps: 4, minutes: 3, done: true, icon: 'map-pin' },
  { id: 'night', num: '03', title: 'At night', question: '', steps: 4, minutes: 3, done: false, icon: 'moon' },
];

// ---------- More ----------
export const moreQuickActions: QuickAction[] = [
  { key: 'log', label: 'Seizure Diary', icon: { set: 'feather', name: 'book-open' }, href: '/seizure-diary' },
  { key: 'daily', label: 'Daily Journal', icon: { set: 'feather', name: 'book-open' }, href: '/journal' },
  { key: 'monitoring', label: 'Monitoring', icon: { set: 'feather', name: 'smartphone' }, href: '/settings/monitoring' },
  { key: 'doctor', label: 'Contact Doctor', icon: { set: 'mci', name: 'stethoscope' }, href: '/contact-doctor' },
  { key: 'team', label: 'Care Team', icon: { set: 'feather', name: 'users' }, href: '/settings/care-team' },
  { key: 'reminders', label: 'Reminders', icon: { set: 'feather', name: 'bell' }, href: '/reminders' },
];

export const doctor = {
  name: 'Dr. Aisha Hassan',
  specialty: 'Pediatric Neurologist',
  pendingQuestions: 1,
};

export const settingsGroups = [
  {
    title: 'Family & monitoring',
    items: [
      { key: 'team', label: 'Child & care team', icon: 'users', value: '', href: '/settings/care-team' },
      { key: 'monitoring', label: 'Contactless monitoring', icon: 'smartphone', value: 'On', href: '/settings/monitoring' },
      { key: 'channels', label: 'Alert channels', icon: 'bell', value: 'Push, SMS, Call', href: '/settings/alert-channels' },
    ],
  },
  {
    title: 'Settings',
    items: [
      { key: 'language', label: 'Language', icon: 'globe', value: 'English', href: '/settings/language' },
      { key: 'mfa', label: 'Two-step verification', icon: 'shield', value: 'On', href: '/settings/security' },
      { key: 'consent', label: 'Consent & privacy', icon: 'file-text', value: '', href: '/settings/consent' },
      { key: 'help', label: 'Help & support', icon: 'help-circle', value: '', href: '/settings/help' },
    ],
  },
];

// Titles for every "coming soon" screen
export const soonTitles: Record<string, string> = {
  'log-seizure': 'Log Seizure',
  'contact-doctor': 'Contact Doctor',
  'first-aid': 'First-Aid Guide',
  'daily-log': 'Daily Log',
  'daily-journal': 'Daily Journal',
  'add-reminders': 'Add Reminders',
  'monitoring': 'Monitoring',
  'care-team': 'Child & Care Team',
  'child-profile': "Lina's Profile",
  'ask-rafeeq': 'Ask Rafeeq',
  'alert-channels': 'Alert Channels',
  'language': 'Language',
  'security': 'Two-step Verification',
  'consent': 'Consent & Privacy',
  'help': 'Help & Support',
  'profile': 'Your Profile',
  'date-range': 'Date Range',
  'module': 'Training Module',
  'topic': 'Training Topic',
  'scenario': 'Practice Scenario',
  'all-topics': 'All Topics',
  'arabic': 'العربية',
  'sign-out': 'Sign Out',
};
