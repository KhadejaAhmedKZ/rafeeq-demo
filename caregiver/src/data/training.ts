// Training content for the Learn tab: lessons, key points, scenarios and quizzes.
// Every educational statement lists the knowledge-base chunk IDs it comes from (`src`).
// Only Module 01 and Module 02 have approved content in this prototype; the rest show their review status.
import { createStore } from './store';
import { settingsStore, updateSettings } from './settings';
import { moreTopics, requiredModules } from './mock';

export type Src = string[]; // knowledge-base chunk IDs, e.g. 'CDC-003::005'

export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  video?: number; // require()'d asset
  status: 'published' | 'review';
};

export type ModuleContent = {
  objectives: string[];
  lessons: Lesson[];
  activityIds: string[];
  keyPoints: { text: string; src: Src }[];
  scenarioIds: string[];
  quizId?: string;
};

// Organisations behind each source, shown on the module screen.
export const SOURCE_ORGS: Record<string, string> = {
  'CDC-001': 'U.S. Centers for Disease Control and Prevention (CDC)',
  'CDC-002': 'U.S. Centers for Disease Control and Prevention (CDC)',
  'CDC-003': 'U.S. Centers for Disease Control and Prevention (CDC)',
  'CDC-004': 'U.S. Centers for Disease Control and Prevention (CDC)',
  'YE-004': 'Young Epilepsy (UK charity)',
};

export const SOURCE_NAMES: Record<string, string> = {
  'CDC-001': 'CDC – Epilepsy Basics',
  'CDC-002': 'CDC – Types of Seizures',
  'CDC-003': 'CDC – First Aid for Seizures',
  'CDC-004': 'CDC – SUDEP',
  'YE-004': 'Young Epilepsy – Monitoring seizures',
};

export const sourceName = (chunk: string) => SOURCE_NAMES[chunk.split('::')[0]] ?? chunk.split('::')[0];

export const content: Record<string, ModuleContent> = {
  'understanding-epilepsy': {
    objectives: [
      'Explain what epilepsy and a seizure are',
      'Recognise that seizures do not always involve falling or shaking',
      'Tell focal, absence and tonic-clonic seizures apart',
      'Know when a seizure needs a 998 call',
    ],
    lessons: [
      { id: 'm01-l1', title: 'What is epilepsy? Seizures and their types', minutes: 2, video: require('../../assets/videos/module01-lesson1.mp4'), status: 'published' },
      { id: 'm01-l2', title: 'Living with epilepsy: causes and treatment', minutes: 2, status: 'review' },
    ],
    activityIds: [],
    keyPoints: [
      { text: 'Epilepsy is a brain disorder that causes repeated seizures. A seizure is a change in normal brain activity that lasts from a few seconds to a few minutes.', src: ['CDC-001::000'] },
      { text: 'Epilepsy is not contagious and cannot spread from person to person.', src: ['CDC-001::000'] },
      { text: 'Not all seizures involve falling or shaking. A child may stare into space, seem confused, wander or be unable to answer questions.', src: ['CDC-001::003'] },
      { text: 'Focal seizures start on one side of the brain. Generalized seizures start on both sides at the same time.', src: ['CDC-002::001'] },
      { text: 'Tonic-clonic seizures cause muscle stiffness and rhythmic jerking. They usually last a few minutes and can leave the child confused and tired.', src: ['CDC-002::006'] },
      { text: 'Absence seizures are short, sudden lapses: staring, quick blinking, or chewing or hand movements. They are easy to miss.', src: ['CDC-002::007'] },
      { text: 'A child can have more than one type of seizure.', src: ['CDC-002::001'] },
      { text: 'Call 998 if a seizure lasts more than 5 minutes or the child does not wake up fully between seizures.', src: ['CDC-002::000'] },
    ],
    scenarioIds: [],
    quizId: 'understanding-epilepsy',
  },
  'first-aid': {
    objectives: [
      'Keep your child safe during a seizure, step by step',
      'Avoid the actions that can cause harm',
      'Care for your child after the seizure',
      'Know exactly when to call 998',
    ],
    lessons: [
      { id: 'm02-l1', title: 'Seizure first aid, step by step', minutes: 3, status: 'review' },
      { id: 'm02-l2', title: 'When to call 998', minutes: 2, status: 'review' },
    ],
    activityIds: ['sequence', 'safe-unsafe', 'timed'],
    keyPoints: [
      { text: 'Stay calm, stay with your child, and time the seizure.', src: ['CDC-003::003'] },
      { text: 'Clear the space around them, put something soft and flat under their head, and loosen anything around the neck.', src: ['CDC-003::004'] },
      { text: 'Turn them gently onto one side with their mouth pointing to the ground. This keeps the airway clear.', src: ['CDC-003::003', 'CDC-003::004'] },
      { text: 'Never hold your child down or stop their movements, and never put anything in their mouth.', src: ['CDC-003::006'] },
      { text: "Don't give water or food until your child is fully alert. Once alert, comfort them and explain what happened.", src: ['CDC-003::003', 'CDC-003::006'] },
      { text: 'Call 998 if the seizure lasts more than 5 minutes, another starts soon after, your child has trouble breathing or waking up, is injured, or the seizure happens in water.', src: ['CDC-003::005'] },
    ],
    scenarioIds: [], // story practice lives in the hub's "Practice in real life" section
    quizId: 'first-aid',
  },
};

// ---------- Scenarios ----------
export type Choice = { text: string; correct: boolean; feedback: string; src: Src };
export type Step = { situation: string; question: string; critical: boolean; choices: Choice[] };
export type Scenario = { id: string; num: string; title: string; place: string; intro: string; steps: Step[] };

export const scenarioBank: Scenario[] = [
  {
    id: 'school',
    num: '01',
    title: 'A seizure happens at school',
    place: 'School',
    intro: 'You arrive to pick Lina up from school. In the yard, she suddenly falls and starts to jerk.',
    steps: [
      {
        situation: 'Lina is on the ground and her arms and legs are jerking.',
        question: 'What do you do first?',
        critical: true,
        choices: [
          { text: 'Stay calm, stay with her and note the time', correct: true, feedback: 'Right. Staying calm and timing the seizure tells you whether you need emergency help.', src: ['CDC-003::003'] },
          { text: 'Hold her arms and legs still', correct: false, feedback: 'Holding a child down or stopping their movements can injure them, or you.', src: ['CDC-003::006'] },
          { text: 'Run to get her some water', correct: false, feedback: "Don't leave her, and don't give water or food until she is fully alert. It could make her choke.", src: ['CDC-003::003', 'CDC-003::006'] },
        ],
      },
      {
        situation: 'A teacher hurries over with a ruler to put between her teeth "so she doesn\'t bite her tongue".',
        question: 'What do you say?',
        critical: true,
        choices: [
          { text: 'Thank them and let them do it', correct: false, feedback: 'Never put anything in a child\'s mouth during a seizure. It can hurt their teeth or jaw.', src: ['CDC-003::006'] },
          { text: 'Stop them: nothing goes in her mouth', correct: true, feedback: 'Right. Nothing should be put in the mouth during a seizure.', src: ['CDC-003::006'] },
        ],
      },
      {
        situation: 'Lina is still jerking. There is a bench and a school bag next to her head.',
        question: 'What next?',
        critical: true,
        choices: [
          { text: 'Move the bag and bench away, put a jacket under her head and turn her gently onto her side', correct: true, feedback: 'Right. Clearing the space prevents injury, and lying on her side with her mouth pointing down keeps her airway clear.', src: ['CDC-003::004'] },
          { text: 'Lift her up and carry her inside', correct: false, feedback: 'Keep her where she is and make the space around her safe instead.', src: ['CDC-003::004'] },
        ],
      },
      {
        situation: 'Your timer shows 6 minutes and the seizure has not stopped.',
        question: 'What do you do?',
        critical: true,
        choices: [
          { text: 'Wait a little longer, it will probably stop', correct: false, feedback: 'A seizure lasting more than 5 minutes needs emergency help straight away.', src: ['CDC-003::005'] },
          { text: 'Call 998 now and stay with her', correct: true, feedback: 'Right. Over 5 minutes is an emergency: call 998.', src: ['CDC-003::005'] },
          { text: 'Put her in the car and drive to hospital', correct: false, feedback: 'Call 998 and stay with her. Help comes to you.', src: ['CDC-003::005'] },
        ],
      },
    ],
  },
  {
    id: 'public',
    num: '02',
    title: 'A seizure in a shopping mall',
    place: 'In public',
    intro: 'You are shopping with Lina when she suddenly stiffens and starts to fall.',
    steps: [
      {
        situation: 'Lina is starting to fall.',
        question: 'What do you do?',
        critical: false,
        choices: [
          { text: 'Ease her gently to the ground', correct: true, feedback: 'Right. Easing her down helps prevent a fall injury.', src: ['CDC-003::004'] },
          { text: 'Try to keep her standing up', correct: false, feedback: 'Ease her to the ground if she appears to be falling, then clear the space around her.', src: ['CDC-003::004'] },
        ],
      },
      {
        situation: 'She is jerking on the floor. A kind stranger offers to give rescue breaths.',
        question: 'What do you say?',
        critical: true,
        choices: [
          { text: 'Yes, please help her breathe', correct: false, feedback: "Don't give mouth-to-mouth breaths during a seizure. People usually start breathing again on their own afterwards.", src: ['CDC-003::006'] },
          { text: 'No thank you; please help me clear the space around her', correct: true, feedback: 'Right. Rescue breaths are not given during a seizure; making the space safe is what helps.', src: ['CDC-003::004', 'CDC-003::006'] },
        ],
      },
      {
        situation: 'The space is clear and her head is on your folded scarf.',
        question: 'How should she lie?',
        critical: true,
        choices: [
          { text: 'Gently on one side, mouth pointing to the ground', correct: true, feedback: 'Right. This keeps her airway clear.', src: ['CDC-003::004'] },
          { text: 'Flat on her back, held still', correct: false, feedback: 'Turn her gently onto one side, and never hold her still.', src: ['CDC-003::004', 'CDC-003::006'] },
        ],
      },
      {
        situation: 'The seizure stops after 2 minutes. Lina is awake but confused. Someone offers her juice.',
        question: 'What do you do?',
        critical: false,
        choices: [
          { text: 'Give her the juice to help her recover', correct: false, feedback: "Don't give water or food until she is fully alert. It could make her choke.", src: ['CDC-003::006'] },
          { text: 'Stay with her, help her sit somewhere safe, and comfort her once she is alert', correct: true, feedback: 'Right. Let her recover in a safe place, then comfort her and explain what happened.', src: ['CDC-003::003'] },
        ],
      },
    ],
  },
  {
    id: 'night',
    num: '03',
    title: 'A seizure at night',
    place: 'At night',
    intro: "At 2 a.m., Lina's seizure monitor alerts you.",
    steps: [
      {
        situation: 'The monitor has gone off in the middle of the night.',
        question: 'What do you do?',
        critical: true,
        choices: [
          { text: 'Go and check on her straight away', correct: true, feedback: 'Right. Monitors alert you so you can check and help. They do not detect every seizure, so they add to, not replace, your care.', src: ['YE-004::003'] },
          { text: 'Wait to see if it goes off again', correct: false, feedback: 'An alert means she may need help now. Go and check.', src: ['YE-004::003'] },
        ],
      },
      {
        situation: 'Lina is jerking in bed, close to the edge and the bedside table.',
        question: 'What next?',
        critical: true,
        choices: [
          { text: 'Note the time, move the table away and turn her gently onto her side', correct: true, feedback: 'Right. Timing it, clearing the space and keeping her on her side are the key steps.', src: ['CDC-003::003', 'CDC-003::004'] },
          { text: 'Hold her down so she does not roll off the bed', correct: false, feedback: "Don't hold her down. Clear the space and turn her onto her side instead.", src: ['CDC-003::004', 'CDC-003::006'] },
        ],
      },
      {
        situation: 'The seizure stops after 3 minutes, but before she wakes up, another seizure starts.',
        question: 'What do you do?',
        critical: true,
        choices: [
          { text: 'Call 998', correct: true, feedback: 'Right. Another seizure soon after the first one, or trouble waking up, needs emergency help.', src: ['CDC-003::005'] },
          { text: 'Let her sleep it off and tell the doctor in the morning', correct: false, feedback: 'Another seizure soon after the first one is a reason to call 998 now.', src: ['CDC-003::005'] },
        ],
      },
      {
        situation: 'Lina is now safe and resting. She has had several seizures during sleep this month.',
        question: 'What should you do next?',
        critical: false,
        choices: [
          { text: "Tell her doctor she is still having seizures, and ask about her SUDEP risk", correct: true, feedback: 'Right. Seizures during sleep are a possible SUDEP risk factor, and the doctor should know about ongoing seizures.', src: ['CDC-004::005', 'CDC-004::006'] },
          { text: 'Nothing, as long as she is fine in the morning', correct: false, feedback: 'Tell the doctor about ongoing seizures, especially during sleep.', src: ['CDC-004::005', 'CDC-004::006'] },
        ],
      },
    ],
  },
];

// ---------- Quizzes ----------
export type QuizQ = { q: string; options: string[]; answer: number; why: string; src: Src; topic?: string; review?: { lessonId?: string; at?: number } };

export const QUIZ_SIZE = 5;
export const PASS_MARK = 0.8;

export const quizBank: Record<string, QuizQ[]> = {
  'understanding-epilepsy': [
    { q: 'What is a seizure?', options: ['A change in normal brain activity lasting seconds to minutes', 'Always a fall with shaking', 'An infection that spreads to others', 'A sign the child is not taking food'], answer: 0, why: 'A seizure is a change in normal brain activity that lasts from a few seconds to a few minutes.', src: ['CDC-001::000'], topic: 'What a seizure is', review: { lessonId: 'm01-l1', at: 29.8 } },
    { q: 'Can epilepsy spread from one person to another?', options: ['Yes, through close contact', 'Yes, through sharing food', 'No, it is not contagious'], answer: 2, why: 'Epilepsy is not contagious and cannot spread from person to person.', src: ['CDC-001::000'], topic: 'Epilepsy is not contagious', review: { lessonId: 'm01-l1', at: 36.9 } },
    { q: 'Which of these can be a sign of a seizure?', options: ['Staring into space and not answering', 'Sneezing several times', 'Feeling hungry before meals'], answer: 0, why: 'Not all seizures involve shaking. Staring, confusion and not answering can all be signs.', src: ['CDC-001::003'], topic: 'Signs of a seizure', review: { lessonId: 'm01-l1', at: 55.1 } },
    { q: 'Where does a focal seizure begin?', options: ['On both sides of the brain at once', 'On one side of the brain', 'In the spine'], answer: 1, why: 'Focal seizures begin on one side of the brain; generalized seizures begin on both sides.', src: ['CDC-002::001'], topic: 'Focal and generalized seizures', review: { lessonId: 'm01-l1', at: 67.7 } },
    { q: 'What happens in a tonic-clonic seizure?', options: ['A short stare with quick blinking', 'Muscle stiffness, then rhythmic jerking', 'A brief feeling of déjà vu only'], answer: 1, why: 'Tonic-clonic seizures cause muscle stiffness and rhythmic jerking, usually for a few minutes.', src: ['CDC-002::006'], topic: 'Tonic-clonic seizures', review: { lessonId: 'm01-l1', at: 93.3 } },
    { q: 'What does an absence seizure usually look like?', options: ['A short, sudden lapse: staring or quick blinking', 'Falling and jerking for several minutes', 'Shouting and running'], answer: 0, why: 'Absence seizures are short lapses of consciousness, such as staring or quick blinking, and are easy to miss.', src: ['CDC-002::007'], topic: 'Absence seizures', review: { lessonId: 'm01-l1', at: 86.1 } },
    { q: 'Can a child have more than one type of seizure?', options: ['No, always the same type', 'Yes', 'Only adults can'], answer: 1, why: 'A person with epilepsy can have more than one type of seizure.', src: ['CDC-002::001'], topic: 'Types of seizures', review: { lessonId: 'm01-l1', at: 65.1 } },
    { q: 'When should you call 998?', options: ['For every seizure, however short', 'If a seizure lasts more than 5 minutes or the child does not wake fully between seizures', 'Only if the child asks you to'], answer: 1, why: 'Call for emergency help if a seizure lasts more than 5 minutes or the child does not wake up fully between seizures.', src: ['CDC-002::000'], topic: 'When to call 998', review: { lessonId: 'm01-l1', at: 104.6 } },
  ],
  'first-aid': [
    { q: 'What should you do first when a seizure starts?', options: ['Stay calm and time it', 'Hold the child still', 'Give them water'], answer: 0, why: 'Keep calm, stay with the child and time the seizure.', src: ['CDC-003::003'], topic: 'Staying calm and timing it' },
    { q: 'Should you put something in a child\'s mouth during a seizure?', options: ['Yes, so they don\'t bite their tongue', 'No, never', 'Only a soft cloth'], answer: 1, why: "Don't put anything in their mouth. It can hurt their teeth or jaw.", src: ['CDC-003::006'], topic: 'Nothing in the mouth' },
    { q: 'How should the child lie during a convulsive seizure?', options: ['Flat on their back', 'Gently on one side, mouth pointing to the ground', 'Sitting up'], answer: 1, why: 'Turning them gently onto one side keeps the airway clear.', src: ['CDC-003::004'], topic: 'Turning onto the side' },
    { q: 'What goes under the child\'s head?', options: ['Nothing', 'Something soft and flat, like a jacket', 'A pillow held firmly'], answer: 1, why: 'Put something soft and flat under their head.', src: ['CDC-003::004'], topic: 'Making the space safe' },
    { q: 'Why should you not hold the child down?', options: ['It could injure them or you', 'It makes the seizure last longer for sure', 'It is fine to hold them down'], answer: 0, why: "Don't hold the person down or stop their movements. This could injure you or them.", src: ['CDC-003::006'], topic: 'Not holding down' },
    { q: 'When can you give water or food after a seizure?', options: ['Straight away', 'Only once the child is fully alert', 'During the seizure'], answer: 1, why: "Don't offer water or food until they are fully alert, as it could cause choking.", src: ['CDC-003::006'], topic: 'Care after the seizure' },
    { q: 'Which of these is a reason to call 998?', options: ['The seizure lasted 1 minute and the child woke up', 'Another seizure starts soon after the first one', 'The child is sleepy after a short seizure'], answer: 1, why: 'Call for help if another seizure starts soon after the first one.', src: ['CDC-003::005'], topic: 'When to call 998' },
    { q: 'A seizure has lasted more than 5 minutes. What do you do?', options: ['Wait a few more minutes', 'Call 998', 'Message the doctor and wait'], answer: 1, why: 'A seizure lasting more than 5 minutes needs emergency help.', src: ['CDC-003::005'], topic: 'When to call 998' },
  ],
};

// ---------- Arabic titles (Learn tab language switch) ----------
export const AR_TITLES: Record<string, string> = {
  'understanding-epilepsy': 'مقدمة عن الصرع وأنواع النوبات',
  'first-aid': 'الإسعافات الأولية للنوبات والاستجابة للطوارئ',
  'rescue-plan': 'أدوية الإنقاذ وخطط التعامل مع النوبات',
  'daily-medicine': 'الأدوية اليومية والالتزام بها',
  triggers: 'التعرف على محفزات النوبات',
  'night-safety': 'سلامة النوم والوعي بالوفاة المفاجئة في الصرع',
  'school-life': 'المدرسة والحياة اليومية',
  'learning-feelings': 'النمو والتعلّم والصحة النفسية',
  'self-care': 'صحة مقدّم الرعاية',
  syndromes: 'متلازمات الصرع لدى الأطفال',
  tests: 'الفحوصات والإجراءات التشخيصية',
  'other-treatments': 'خيارات علاجية إضافية',
  ramadan: 'الاعتبارات الثقافية ورمضان',
};

// The Learn hub's EN/عربي switch is the same setting as More → Language: it changes the whole app.
export const learnLang = {
  use: () => settingsStore.use().language,
  get: () => settingsStore.get().language,
  set: (l: 'en' | 'ar') => updateSettings({ language: l }),
};

// ---------- Progress (per caregiver, in memory) ----------
export type ModuleProgress = {
  lessonsDone: string[];
  scenariosPassed: string[];
  activitiesDone?: string[];
  quiz?: { best: number; attempts: number; passed: boolean; lastAt?: string };
};

export const progressStore = createStore<Record<string, ModuleProgress>>({
  'understanding-epilepsy': { lessonsDone: [], scenariosPassed: [] },
  'first-aid': { lessonsDone: [], scenariosPassed: ['public'] },
}, 'progress');

export const getProgress = (id: string): ModuleProgress => progressStore.get()[id] ?? { lessonsDone: [], scenariosPassed: [] };

export function updateProgress(id: string, fn: (p: ModuleProgress) => ModuleProgress) {
  progressStore.set((all) => ({ ...all, [id]: fn(all[id] ?? { lessonsDone: [], scenariosPassed: [] }) }));
}

export const markLessonDone = (id: string, lessonId: string) =>
  updateProgress(id, (p) => (p.lessonsDone.includes(lessonId) ? p : { ...p, lessonsDone: [...p.lessonsDone, lessonId] }));

export function moduleInfo(id: string) {
  const req = requiredModules.find((m) => m.id === id);
  const opt = moreTopics.find((t) => t.id === id);
  const base = req ?? opt;
  if (!base) return null;
  return { ...base, required: !!req, num: req?.num, content: content[id] };
}

export const scenarioById = (id: string) => scenarioBank.find((s) => s.id === id);
export const moduleOfScenario = (sid: string) => Object.keys(content).find((k) => content[k].scenarioIds.includes(sid));
export const moduleOfActivity = (aid: string) => Object.keys(content).find((k) => content[k].activityIds.includes(aid));
export const markActivityDone = (aid: string) => {
  const m = moduleOfActivity(aid);
  if (m) updateProgress(m, (p) => (p.activitiesDone?.includes(aid) ? p : { ...p, activitiesDone: [...(p.activitiesDone ?? []), aid] }));
};

export function pickQuiz(id: string): QuizQ[] {
  const bank = quizBank[id] ?? [];
  const copy = [...bank];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(QUIZ_SIZE, copy.length));
}

/** Steps in a module that has approved content (published lessons, scenarios, quiz) and how many are done. */
export function moduleSteps(id: string, p: ModuleProgress | undefined) {
  const info = moduleInfo(id);
  const c = info?.content;
  if (!c) return { total: 0, done: 0 };
  const lessons = c.lessons.filter((l) => l.status === 'published');
  const total = lessons.length + c.activityIds.length + c.scenarioIds.length + (c.quizId ? 1 : 0);
  const done =
    lessons.filter((l) => p?.lessonsDone.includes(l.id)).length +
    c.activityIds.filter((a) => p?.activitiesDone?.includes(a)).length +
    c.scenarioIds.filter((s) => p?.scenariosPassed.includes(s)).length +
    (c.quizId && p?.quiz?.passed ? 1 : 0);
  return { total, done };
}


// ---------- Resume ("continue where you left off") ----------
export type LastActivity = { kind: 'lesson'; moduleId: string; lessonId: string; position: number; title: string } | { kind: 'module'; moduleId: string; title: string };
export const lastActivity = createStore<LastActivity | null>(null, 'lastActivity');

export function lessonById(lessonId: string) {
  for (const [moduleId, c] of Object.entries(content)) {
    const l = c.lessons.find((x) => x.id === lessonId);
    if (l) return { moduleId, lesson: l };
  }
  return null;
}

export const moduleOrgs = (id: string) => {
  const c = content[id];
  if (!c) return [];
  const ids = new Set<string>();
  c.keyPoints.forEach((k) => k.src.forEach((x) => ids.add(x.split('::')[0])));
  (quizBank[c.quizId ?? ''] ?? []).forEach((q) => q.src.forEach((x) => ids.add(x.split('::')[0])));
  return Array.from(new Set(Array.from(ids).map((x) => SOURCE_ORGS[x] ?? x)));
};

// Activities count towards module completion alongside lessons, scenarios and the quiz.
export const ACTIVITY_TITLES: Record<string, { title: string; sub: string; icon: string }> = {
  sequence: { title: 'Put first aid in order', sub: 'Arrange the steps', icon: 'list' },
  'safe-unsafe': { title: 'Safe or unsafe?', sub: 'Judge each picture in a story', icon: 'image' },
  timed: { title: 'The 5-minute seizure', sub: 'A timed emergency drill', icon: 'clock' },
};
