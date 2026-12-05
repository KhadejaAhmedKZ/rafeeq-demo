/**
 * DEMO DATA for the clinician and admin dashboard. Every person, clinic and
 * licence number here is fictional.
 *
 * The shapes follow the Prisma models (DetectedEvent, EventVital,
 * MedicationLog, SleepLog, DiaryEntry, AuraEvent, Message...) so the screens
 * can switch to the real API later without being redesigned.
 *
 * Dates are local times without a time zone ("2026-11-28T02:14"), so they show
 * the same clock time on every computer. "Today" is fixed so the demo always
 * tells the same story.
 */

export const DEMO_TODAY = "2026-11-30";

/** Demo sign-in accounts. The real app uses Supabase Auth with MFA. */
export const DEMO_USERS = [
  {
    id: "u-neuro-1",
    role: "neurologist",
    email: "layla.haddad@rafeeq.demo",
    password: "rafeeq123",
    mfaCode: "123456",
    name: { en: "Dr. Layla Haddad", ar: "د. ليلى حداد" },
    initials: "LH",
  },
  {
    id: "u-admin-1",
    role: "admin",
    email: "admin@rafeeq.demo",
    password: "rafeeq123",
    mfaCode: "123456",
    name: { en: "Rafeeq Admin", ar: "مسؤول رفيق" },
    initials: "RA",
  },
];

// ---------------------------------------------------------------- patients

const PATIENT_DEFS = [
  {
    id: "p-omar",
    name: { en: "Omar Khalid", ar: "عمر خالد" },
    initials: "OK",
    age: 9,
    sex: "male",
    diagnosis: "focal",
    diagnosedYear: 2024,
    caregiver: { id: "cg-huda", name: { en: "Huda Khalid", ar: "هدى خالد" }, relation: "mother" },
    medications: [
      { id: "m-omar-1", name: "Levetiracetam", dosage: "250 mg", doses: ["08:00", "20:00"] },
    ],
    monitoring: { active: true, lastNightHours: 9.7, signal: "good" },
    sleepMean: 8.6,
    previousPeriodSeizures: 4,
    missed: [
      "2026-09-10 20:00",
      "2026-09-30 08:00",
      "2026-10-27 20:00",
      "2026-10-29 08:00",
      "2026-10-30 20:00",
      "2026-11-01 20:00",
      "2026-11-02 08:00",
      "2026-11-27 20:00",
    ],
    sleepOverrides: { "2026-11-25": 6.0, "2026-10-26": 7.2 },
    events: [
      {
        id: "e-omar-1",
        startedAt: "2026-09-09T03:10",
        durationSec: 64,
        source: "detected",
        status: "confirmed",
        seizureType: "focal_to_bilateral",
        confidence: 0.88,
        signalQuality: "good",
        note: "Short stiffening, then he went back to sleep quickly.",
      },
      {
        id: "e-omar-2",
        startedAt: "2026-10-01T01:50",
        durationSec: 95,
        source: "detected",
        status: "confirmed",
        seizureType: "focal_to_bilateral",
        confidence: 0.9,
        signalQuality: "good",
        note: "Jerking on the right side first, then both arms.",
      },
      {
        id: "e-omar-3",
        startedAt: "2026-11-03T02:40",
        durationSec: 120,
        source: "detected",
        status: "confirmed",
        seizureType: "focal_to_bilateral",
        confidence: 0.93,
        signalQuality: "good",
        note: "About two minutes. Very tired in the morning.",
      },
      {
        id: "e-omar-4",
        startedAt: "2026-11-06T23:15",
        durationSec: 70,
        source: "detected",
        status: "confirmed",
        seizureType: "focal_impaired",
        confidence: 0.81,
        signalQuality: "fair",
        note: "He stared and chewed, and did not answer me for about a minute.",
      },
      {
        id: "e-omar-5",
        startedAt: "2026-11-12T04:05",
        durationSec: 88,
        source: "detected",
        status: "confirmed",
        seizureType: "focal_to_bilateral",
        confidence: 0.89,
        signalQuality: "good",
        note: "Similar to last week.",
      },
      {
        id: "e-omar-6",
        startedAt: "2026-11-18T02:30",
        durationSec: 76,
        source: "detected",
        status: "confirmed",
        seizureType: null,
        confidence: 0.86,
        signalQuality: "good",
        note: "Stiff arms, then shaking. He slept afterwards.",
      },
      {
        id: "e-omar-7",
        startedAt: "2026-11-24T03:02",
        durationSec: 41,
        source: "detected",
        status: "dismissed",
        seizureType: null,
        confidence: 0.58,
        signalQuality: "fair",
        note: "He rolled over in bed. Not a seizure.",
      },
      {
        id: "e-omar-8",
        startedAt: "2026-11-28T02:14",
        durationSec: 112,
        source: "detected",
        status: "confirmed",
        seizureType: null,
        confidence: 0.91,
        signalQuality: "good",
        note: "Woke up to the alarm. His arms were stiff, then jerking for about two minutes. Very sleepy afterwards.",
      },
    ],
    auras: [
      { id: "a-omar-1", openedAt: "2026-09-20T17:10", feeling: "scared", breathingCompleted: true },
      { id: "a-omar-2", openedAt: "2026-10-15T07:45", feeling: "dizzy", breathingCompleted: true },
      { id: "a-omar-3", openedAt: "2026-11-26T16:40", feeling: "tummy", breathingCompleted: true },
    ],
    diary: [
      {
        id: "d-omar-1",
        occurredAt: "2026-10-26T18:00",
        entryType: "illness",
        notes: "Fever of 38.2°C and a cold. Gave paracetamol.",
      },
      {
        id: "d-omar-2",
        occurredAt: "2026-11-25T19:30",
        entryType: "trigger",
        notes: "Late night at a family wedding, slept about 6 hours.",
      },
    ],
    messages: [
      {
        id: "msg-omar-1",
        from: "caregiver",
        sentAt: "2026-11-03T09:12",
        body: "He had a longer seizure last night, about two minutes. Should we change anything?",
      },
      {
        id: "msg-omar-2",
        from: "doctor",
        sentAt: "2026-11-03T13:40",
        body: "Thank you for logging it. Keep the same dose for now and try not to miss any doses. I will review the trend at the next visit.",
      },
      {
        id: "msg-omar-3",
        from: "caregiver",
        sentAt: "2026-11-29T10:05",
        forwarded: true,
        body: "Can Omar go on the school swimming trip next week?",
      },
    ],
    doctorLastReadAt: "2026-11-03T13:40",
  },
  {
    id: "p-sara",
    name: { en: "Sara Ahmed", ar: "سارة أحمد" },
    initials: "SA",
    age: 7,
    sex: "female",
    diagnosis: "absence",
    diagnosedYear: 2025,
    caregiver: {
      id: "cg-mariam",
      name: { en: "Mariam Ahmed", ar: "مريم أحمد" },
      relation: "mother",
    },
    medications: [
      { id: "m-sara-1", name: "Ethosuximide", dosage: "250 mg", doses: ["07:30", "19:30"] },
    ],
    monitoring: { active: true, lastNightHours: 10.1, signal: "good" },
    sleepMean: 9.8,
    previousPeriodSeizures: 6,
    missed: ["2026-10-12 19:30", "2026-11-08 07:30"],
    sleepOverrides: {},
    events: [
      {
        id: "e-sara-1",
        startedAt: "2026-09-14T08:20",
        durationSec: 10,
        source: "caregiver",
        status: "confirmed",
        seizureType: "absence",
        note: "Stopped talking mid-sentence and stared for a few seconds.",
      },
      {
        id: "e-sara-2",
        startedAt: "2026-10-05T16:45",
        durationSec: 8,
        source: "caregiver",
        status: "confirmed",
        seizureType: "absence",
        note: "Blank stare while drawing, then carried on as if nothing happened.",
      },
      {
        id: "e-sara-3",
        startedAt: "2026-11-20T07:50",
        durationSec: 12,
        source: "caregiver",
        status: "confirmed",
        seizureType: null,
        note: "Stared during breakfast and her eyelids fluttered.",
      },
    ],
    auras: [],
    diary: [
      {
        id: "d-sara-1",
        occurredAt: "2026-11-19T20:00",
        entryType: "note",
        notes: "New school term started. Tired in the evenings.",
      },
    ],
    messages: [
      {
        id: "msg-sara-1",
        from: "doctor",
        sentAt: "2026-10-06T11:00",
        body: "Thanks for the detailed notes. Short staring spells like these are what we expect to see less of as the dose settles.",
      },
    ],
    doctorLastReadAt: "2026-10-06T11:00",
  },
  {
    id: "p-yousef",
    name: { en: "Yousef Al Hashimi", ar: "يوسف الهاشمي" },
    initials: "YH",
    age: 14,
    sex: "male",
    diagnosis: "jme",
    diagnosedYear: 2023,
    caregiver: {
      id: "cg-ahmed",
      name: { en: "Ahmed Al Hashimi", ar: "أحمد الهاشمي" },
      relation: "father",
    },
    medications: [
      { id: "m-yousef-1", name: "Sodium valproate", dosage: "500 mg", doses: ["08:00", "20:00"] },
    ],
    monitoring: { active: true, lastNightHours: 6.4, signal: "fair" },
    sleepMean: 7.1,
    previousPeriodSeizures: 3,
    missed: [
      "2026-09-18 08:00",
      "2026-10-03 20:00",
      "2026-10-10 20:00",
      "2026-11-07 08:00",
      "2026-11-14 20:00",
      "2026-11-21 08:00",
    ],
    sleepOverrides: { "2026-10-10": 5.0, "2026-11-14": 4.5, "2026-11-28": 5.5 },
    events: [
      {
        id: "e-yousef-1",
        startedAt: "2026-10-11T07:05",
        durationSec: 5,
        source: "caregiver",
        status: "confirmed",
        seizureType: "myoclonic",
        note: "Sudden jerk of both arms at breakfast. He dropped his cup.",
      },
      {
        id: "e-yousef-2",
        startedAt: "2026-11-15T06:32",
        durationSec: 4,
        source: "caregiver",
        status: "confirmed",
        seizureType: "myoclonic",
        note: "A few jerks just after waking.",
      },
      {
        id: "e-yousef-3",
        startedAt: "2026-11-15T06:40",
        durationSec: 85,
        source: "detected",
        status: "confirmed",
        seizureType: "generalized_tonic_clonic",
        confidence: 0.94,
        signalQuality: "good",
        note: "Full seizure just after waking. He stayed up very late gaming the night before.",
      },
      {
        id: "e-yousef-4",
        startedAt: "2026-11-29T07:10",
        durationSec: 6,
        source: "caregiver",
        status: "confirmed",
        seizureType: null,
        note: "Morning jerks again after a late night.",
      },
    ],
    auras: [],
    diary: [
      {
        id: "d-yousef-1",
        occurredAt: "2026-10-10T23:30",
        entryType: "trigger",
        notes: "Exam revision until after midnight.",
      },
      {
        id: "d-yousef-2",
        occurredAt: "2026-11-14T23:50",
        entryType: "trigger",
        notes: "Stayed up until 3 a.m. gaming.",
      },
    ],
    messages: [
      {
        id: "msg-yousef-1",
        from: "caregiver",
        sentAt: "2026-11-16T08:30",
        body: "After Saturday's seizure he is worried about his exams. Is there anything we should do about his sleep?",
      },
    ],
    doctorLastReadAt: "2026-11-10T00:00",
  },
  {
    id: "p-lina",
    name: { en: "Lina Saeed", ar: "لينا سعيد" },
    initials: "LS",
    age: 12,
    sex: "female",
    diagnosis: "temporal",
    diagnosedYear: 2022,
    caregiver: {
      id: "cg-rania",
      name: { en: "Rania Saeed", ar: "رانيا سعيد" },
      relation: "mother",
    },
    medications: [
      { id: "m-lina-1", name: "Carbamazepine", dosage: "200 mg", doses: ["08:00", "20:00"] },
    ],
    monitoring: { active: true, lastNightHours: 9.2, signal: "good" },
    sleepMean: 9.1,
    previousPeriodSeizures: 2,
    missed: ["2026-10-20 20:00"],
    sleepOverrides: {},
    events: [
      {
        id: "e-lina-1",
        startedAt: "2026-10-22T01:30",
        durationSec: 30,
        source: "detected",
        status: "dismissed",
        seizureType: null,
        confidence: 0.55,
        signalQuality: "fair",
        note: "She was coughing, not a seizure.",
      },
    ],
    auras: [
      { id: "a-lina-1", openedAt: "2026-10-02T15:00", feeling: "smell", breathingCompleted: true },
    ],
    diary: [],
    messages: [],
    doctorLastReadAt: null,
  },
  {
    id: "p-adam",
    name: { en: "Adam Rahman", ar: "آدم رحمن" },
    initials: "AR",
    age: 16,
    sex: "male",
    diagnosis: "generalized",
    diagnosedYear: 2020,
    caregiver: {
      id: "cg-faisal",
      name: { en: "Faisal Rahman", ar: "فيصل رحمن" },
      relation: "father",
    },
    medications: [
      { id: "m-adam-1", name: "Lamotrigine", dosage: "100 mg", doses: ["08:00", "20:00"] },
    ],
    monitoring: { active: false, pausedSince: "2026-11-10", signal: null },
    sleepMean: 7.6,
    previousPeriodSeizures: 1,
    missRate: 0.14,
    missed: [],
    sleepOverrides: {},
    events: [
      {
        id: "e-adam-1",
        startedAt: "2026-09-25T22:40",
        durationSec: 60,
        source: "caregiver",
        status: "confirmed",
        seizureType: "generalized_tonic_clonic",
        note: "Seizure at home in the evening, about a minute.",
      },
    ],
    auras: [],
    diary: [
      {
        id: "d-adam-1",
        occurredAt: "2026-11-10T09:00",
        entryType: "note",
        notes: "Adam got a new phone; monitoring needs to be set up again.",
      },
    ],
    messages: [],
    doctorLastReadAt: null,
  },
];

/**
 * Share codes a caregiver might give the doctor. In the real app these are
 * single-use, expire after 24 hours and are stored only as hashes.
 */
const SHARE_CODES = {
  "RFQ-2741": {
    status: "valid",
    patient: {
      id: "p-noor",
      name: { en: "Noor Ibrahim", ar: "نور إبراهيم" },
      initials: "NI",
      age: 6,
      sex: "female",
      diagnosis: "focal",
      diagnosedYear: 2026,
      caregiver: {
        id: "cg-salma",
        name: { en: "Salma Ibrahim", ar: "سلمى إبراهيم" },
        relation: "mother",
      },
      medications: [
        { id: "m-noor-1", name: "Oxcarbazepine", dosage: "150 mg", doses: ["08:00", "20:00"] },
      ],
      monitoring: { active: true, lastNightHours: 10.4, signal: "good" },
      sleepMean: 10.2,
      previousPeriodSeizures: 0,
      missed: ["2026-11-22 20:00"],
      sleepOverrides: {},
      events: [
        {
          id: "e-noor-1",
          startedAt: "2026-11-21T03:20",
          durationSec: 55,
          source: "detected",
          status: "suspected",
          seizureType: null,
          confidence: 0.77,
          signalQuality: "fair",
          note: null,
        },
      ],
      auras: [],
      diary: [],
      messages: [],
      doctorLastReadAt: null,
    },
  },
  "RFQ-9000": { status: "expired" },
};

// ---------------------------------------------------------------- admin

const NEUROLOGIST_APPLICATIONS = [
  {
    id: "n-1",
    name: { en: "Dr. Layla Haddad", ar: "د. ليلى حداد" },
    license: "DEMO-48213",
    workplace: { en: "Pediatric neurology clinic, Abu Dhabi", ar: "عيادة أعصاب الأطفال، أبوظبي" },
    submittedAt: "2026-08-28T10:00",
    status: "verified",
    decidedAt: "2026-09-01T09:30",
  },
  {
    id: "n-2",
    name: { en: "Dr. Karim Nasser", ar: "د. كريم ناصر" },
    license: "DEMO-51907",
    workplace: { en: "Children's hospital, Al Ain", ar: "مستشفى أطفال، العين" },
    submittedAt: "2026-11-27T14:12",
    status: "pending",
  },
  {
    id: "n-3",
    name: { en: "Dr. Amira Youssef", ar: "د. أميرة يوسف" },
    license: "DEMO-60244",
    workplace: { en: "Private neurology practice, Dubai", ar: "عيادة أعصاب خاصة، دبي" },
    submittedAt: "2026-11-29T18:40",
    status: "pending",
  },
  {
    id: "n-4",
    name: { en: "Dr. Samir Odeh", ar: "د. سمير عودة" },
    license: "DEMO-00317",
    workplace: { en: "General practice, Sharjah", ar: "عيادة عامة، الشارقة" },
    submittedAt: "2026-10-12T08:05",
    status: "rejected",
    decidedAt: "2026-10-14T12:00",
  },
];

const KNOWLEDGE_DOCUMENTS = [
  {
    id: "k-1",
    title: { en: "Seizure first aid for families", ar: "الإسعافات الأولية للنوبات للعائلات" },
    language: "en",
    chunks: 24,
    status: "indexed",
    reviewedBy: "Dr. Layla Haddad",
    updatedAt: "2026-10-03",
  },
  {
    id: "k-2",
    title: {
      en: "Seizure first aid for families (Arabic)",
      ar: "الإسعافات الأولية للنوبات للعائلات (عربي)",
    },
    language: "ar",
    chunks: 26,
    status: "indexed",
    reviewedBy: "Dr. Layla Haddad",
    updatedAt: "2026-10-03",
  },
  {
    id: "k-3",
    title: { en: "Epilepsy and school: a guide for teachers", ar: "الصرع والمدرسة: دليل للمعلمين" },
    language: "en",
    chunks: 18,
    status: "indexed",
    reviewedBy: "Dr. Layla Haddad",
    updatedAt: "2026-10-20",
  },
  {
    id: "k-4",
    title: { en: "Sleep and seizures", ar: "النوم والنوبات" },
    language: "en",
    chunks: 11,
    status: "in_review",
    reviewedBy: null,
    updatedAt: "2026-11-26",
  },
  {
    id: "k-5",
    title: {
      en: "Screens, flashing lights and photosensitivity",
      ar: "الشاشات والأضواء الوامضة والحساسية للضوء",
    },
    language: "ar",
    chunks: 9,
    status: "in_review",
    reviewedBy: null,
    updatedAt: "2026-11-28",
  },
];

const AUDIT_SEED = [
  { at: "2026-11-30T08:02", user: "Dr. Layla Haddad", action: "sign_in", details: "MFA verified" },
  {
    at: "2026-11-29T21:15",
    user: "Dr. Layla Haddad",
    action: "view_patient",
    details: "Omar Khalid",
  },
  {
    at: "2026-11-29T21:16",
    user: "Dr. Layla Haddad",
    action: "export_report",
    details: "Omar Khalid · 90 days",
  },
  {
    at: "2026-11-29T18:41",
    user: "System",
    action: "application_received",
    details: "Dr. Amira Youssef",
  },
  {
    at: "2026-11-28T09:30",
    user: "Rafeeq Admin",
    action: "update_document",
    details: "Screens, flashing lights and photosensitivity",
  },
  {
    at: "2026-11-27T14:13",
    user: "System",
    action: "application_received",
    details: "Dr. Karim Nasser",
  },
  {
    at: "2026-11-20T10:02",
    user: "Dr. Layla Haddad",
    action: "classify_event",
    details: "Yousef Al Hashimi · Generalized tonic-clonic",
  },
  {
    at: "2026-10-14T12:00",
    user: "Rafeeq Admin",
    action: "reject_neurologist",
    details: "Dr. Samir Odeh · licence could not be confirmed",
  },
];

// ---------------------------------------------------------------- generator

/** Small seeded random generator, so the demo data is the same on every load. */
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** Local date string (YYYY-MM-DD) for a Date. */
export function dayKey(date) {
  const p = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export function parseLocal(value) {
  return new Date(value.length === 10 ? `${value}T00:00` : value);
}

const HISTORY_DAYS = 120;

function buildLogs(def) {
  const rand = seeded(hash(def.id));
  const today = parseLocal(DEMO_TODAY);
  const missed = new Set(def.missed);
  const medicationLogs = [];
  const sleepLogs = [];
  for (let i = HISTORY_DAYS - 1; i >= 0; i -= 1) {
    const day = new Date(today);
    day.setDate(today.getDate() - i);
    const key = dayKey(day);
    for (const med of def.medications) {
      for (const dose of med.doses) {
        const taken = !missed.has(`${key} ${dose}`) && !(def.missRate && rand() < def.missRate);
        medicationLogs.push({
          id: `${med.id}-${key}-${dose}`,
          medicationId: med.id,
          logDate: key,
          dose,
          taken,
          takenAt: taken ? `${key}T${dose}` : null,
        });
      }
    }
    const noise = (rand() - 0.5) * 1.2;
    const hours = def.sleepOverrides[key] ?? Math.round((def.sleepMean + noise) * 10) / 10;
    sleepLogs.push({
      id: `${def.id}-sleep-${key}`,
      logDate: key,
      hours,
      quality: hours >= def.sleepMean - 0.4 ? "good" : hours >= 6.5 ? "fair" : "poor",
    });
  }
  return { medicationLogs, sleepLogs };
}

export function buildPatient(def) {
  const { medicationLogs, sleepLogs } = buildLogs(def);
  return {
    ...def,
    events: def.events.map((e) => ({ ...e, childId: def.id, classifiedAt: null })),
    medicationLogs,
    sleepLogs,
  };
}

/** The starting state of the demo store. */
export function createDemoState() {
  return {
    patients: PATIENT_DEFS.map(buildPatient),
    shareCodes: structuredClone(SHARE_CODES),
    applications: structuredClone(NEUROLOGIST_APPLICATIONS),
    documents: structuredClone(KNOWLEDGE_DOCUMENTS),
    audit: AUDIT_SEED.map((entry, i) => ({ id: `audit-seed-${i}`, ...entry })),
  };
}

// ---------------------------------------------------------------- vitals

/**
 * EventVital readings from 10 minutes before to 10 minutes after an event,
 * every 15 seconds. Breathing and heart rate are empty while the child is
 * moving strongly, because sonar cannot measure them then.
 * Events logged by a caregiver have no sensor data.
 */
export function eventVitals(event, age) {
  if (event.source !== "detected") return null;
  const rand = seeded(hash(event.id));
  const baseHr = age < 10 ? 86 : age < 14 ? 78 : 70;
  const baseBr = age < 10 ? 18 : 15;
  const dur = event.durationSec / 60;
  const real = event.status !== "dismissed";
  const points = [];
  for (let m = -10; m <= 10.001; m += 0.25) {
    const during = m >= 0 && m <= dur;
    let movement = 0.05 + rand() * 0.05;
    if (during) movement = real ? 0.72 + 0.25 * Math.abs(Math.sin(m * 9)) : 0.35 + rand() * 0.15;
    let breathing = baseBr + (rand() - 0.5) * 1.6;
    let heartRate = baseHr + (rand() - 0.5) * 5 + (real && m > -2 && m < 0 ? (m + 2) * 7 : 0);
    if (real && during) {
      breathing = null;
      heartRate = null;
    } else if (real && m > dur) {
      const after = m - dur;
      breathing =
        after < 1.2
          ? baseBr * 0.55 + rand()
          : after < 2.7
            ? baseBr * (0.55 + ((after - 1.2) / 1.5) * 0.85) + rand()
            : baseBr * (1.4 - 0.25 * Math.min(1, (after - 2.7) / 6)) + rand();
      heartRate = baseHr * (1 + 0.5 * Math.exp(-after / 3)) + (rand() - 0.5) * 4;
    }
    points.push({
      minute: Math.round(m * 100) / 100,
      movementScore: Math.round(movement * 100) / 100,
      breathingRate: breathing === null ? null : Math.round(breathing * 10) / 10,
      heartRate: heartRate === null ? null : Math.round(heartRate),
    });
  }
  return points;
}
