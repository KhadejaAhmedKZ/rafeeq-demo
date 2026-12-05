// Lesson media: captions/transcripts (English + Arabic) and in-video questions.
// Captions for Module 01 Lesson 1 were transcribed from the narration and timed to the video.
// The Arabic text is a translation awaiting review by the reviewing neurologist.

export type Cue = { start: number; end: number; en: string; ar: string };

export type InVideoQuestion = {
  id: string;
  at: number; // pause here (seconds)
  replayFrom: number; // if wrong, replay from here
  q: string;
  options: string[];
  answer: number;
  explain: string;
  src: string[];
};

export type LessonMedia = { cues: Cue[]; questions: InVideoQuestion[] };

export const lessonMedia: Record<string, LessonMedia> = {
  'm01-l1': {
    cues: [
      { start: 0.2, end: 3.4, en: "Hi there, I'm Rafeeq. It's nice to meet you.", ar: 'مرحباً، أنا رفيق. سعيد بلقائك.' },
      { start: 3.6, end: 9.5, en: 'Seeing your child have a seizure can be frightening, but knowing what to do can make a real difference.', ar: 'قد تكون رؤية طفلك أثناء نوبة أمراً مخيفاً، لكن معرفة ما يجب فعله تُحدث فرقاً حقيقياً.' },
      { start: 9.6, end: 17.9, en: "In this video, we'll explore what epilepsy is, how seizures start in the brain, the main types of seizures, and when to call 998.", ar: 'في هذا الفيديو سنتعرّف على الصرع، وكيف تبدأ النوبات في الدماغ، وأهم أنواع النوبات، ومتى نتصل بالرقم 998.' },
      { start: 18.0, end: 23.2, en: 'Meet Omar and his mother. Omar was recently diagnosed with epilepsy.', ar: 'تعرّفوا على عمر ووالدته. شُخّص عمر مؤخراً بالصرع.' },
      { start: 23.4, end: 25.9, en: 'What does epilepsy actually mean?', ar: 'ماذا يعني الصرع فعلاً؟' },
      { start: 26.0, end: 29.7, en: 'Epilepsy is a brain condition that causes repeated seizures.', ar: 'الصرع حالة في الدماغ تسبّب نوبات متكرّرة.' },
      { start: 29.8, end: 36.8, en: 'A seizure is a sudden change in normal brain activity. It can last from a few seconds to a few minutes.', ar: 'النوبة تغيّر مفاجئ في نشاط الدماغ الطبيعي، وقد تستمر من بضع ثوانٍ إلى بضع دقائق.' },
      { start: 36.9, end: 41.3, en: 'Epilepsy is not contagious. It does not spread from person to person.', ar: 'الصرع غير معدٍ، ولا ينتقل من شخص إلى آخر.' },
      { start: 41.4, end: 44.2, en: 'So Omar can play with his friends as usual.', ar: 'لذلك يستطيع عمر اللعب مع أصدقائه كالمعتاد.' },
      { start: 44.3, end: 51.9, en: 'Epilepsy can have different causes, such as genetic conditions, brain injury, infection, or loss of oxygen to the brain.', ar: 'للصرع أسباب مختلفة، مثل الحالات الوراثية، أو إصابة الدماغ، أو العدوى، أو نقص الأكسجين في الدماغ.' },
      { start: 52.0, end: 55.0, en: 'In many children, the cause is not known.', ar: 'وعند كثير من الأطفال يبقى السبب غير معروف.' },
      { start: 55.1, end: 58.9, en: 'Seizures do not always involve falling or shaking.', ar: 'لا تشمل النوبات دائماً السقوط أو الارتجاف.' },
      { start: 59.0, end: 65.0, en: 'A child may stare, seem confused, wander, make unusual movements, or not answer when you speak.', ar: 'قد يحدّق الطفل، أو يبدو مرتبكاً، أو يتجوّل، أو يقوم بحركات غير معتادة، أو لا يجيب عندما تتحدث إليه.' },
      { start: 65.1, end: 67.6, en: 'There are two main types of seizures.', ar: 'هناك نوعان رئيسيان من النوبات.' },
      { start: 67.7, end: 73.6, en: 'Focal seizures begin on one side of the brain. Generalized seizures begin on both sides at the same time.', ar: 'تبدأ النوبات البؤرية في جانب واحد من الدماغ، بينما تبدأ النوبات المعمّمة في الجانبين في الوقت نفسه.' },
      { start: 73.7, end: 80.0, en: 'In a focal aware seizure, a child stays aware and may feel déjà vu or a funny feeling in the stomach.', ar: 'في النوبة البؤرية مع الوعي يبقى الطفل واعياً، وقد يشعر بأنه عاش الموقف من قبل أو بإحساس غريب في المعدة.' },
      { start: 80.1, end: 86.0, en: 'In a focal impaired awareness seizure, they may seem dazed, smack their lips, or pick at their clothes.', ar: 'في النوبة البؤرية مع ضعف الوعي قد يبدو الطفل شارداً، أو يطبق شفتيه، أو يعبث بملابسه.' },
      { start: 86.1, end: 93.2, en: 'Absence seizures are short, sudden lapses of awareness. The child may stare into space or blink quickly.', ar: 'نوبات الغياب فقدان قصير ومفاجئ للوعي؛ قد يحدّق الطفل في الفراغ أو يرمش بسرعة.' },
      { start: 93.3, end: 101.0, en: 'Tonic-clonic seizures cause the body to stiffen, then jerk rhythmically, and usually last a few minutes.', ar: 'تسبّب النوبات التوترية الرمعية تيبّس الجسم ثم ارتجافه بشكل منتظم، وتستمر عادة بضع دقائق.' },
      { start: 101.1, end: 104.5, en: 'Afterwards, the child may be confused and very tired.', ar: 'وبعدها قد يكون الطفل مرتبكاً ومتعباً جداً.' },
      { start: 104.6, end: 112.0, en: 'Call 998 if the seizure lasts longer than five minutes, or another seizure starts soon after,', ar: 'اتصل بالرقم 998 إذا استمرت النوبة أكثر من خمس دقائق، أو بدأت نوبة أخرى بعدها بقليل،' },
      { start: 112.1, end: 120.9, en: 'if your child has trouble breathing or waking up, is injured, the seizure happens in water, or it is their first seizure ever.', ar: 'أو إذا واجه طفلك صعوبة في التنفس أو الاستيقاظ، أو أُصيب، أو حدثت النوبة في الماء، أو كانت أول نوبة له على الإطلاق.' },
      { start: 121.0, end: 124.8, en: 'Remember: epilepsy is a brain condition. It is not contagious.', ar: 'تذكّر: الصرع حالة في الدماغ، وهو غير معدٍ.' },
      { start: 124.9, end: 129.4, en: 'Seizures can look very different, and knowing the signs helps you act quickly.', ar: 'قد تبدو النوبات مختلفة جداً، ومعرفة علاماتها تساعدك على التصرّف بسرعة.' },
      { start: 129.5, end: 134.5, en: "In the next video, we'll learn seizure first aid.", ar: 'في الفيديو التالي سنتعلّم الإسعافات الأولية للنوبات.' },
    ],
    questions: [
      {
        id: 'q-contagious', at: 41.3, replayFrom: 26.0,
        q: "Can Omar's friends catch epilepsy from him?",
        options: ['Yes, if they play closely together', 'No, epilepsy is not contagious'],
        answer: 1,
        explain: 'Epilepsy is a brain condition. It is not contagious and cannot spread from person to person.',
        src: ['CDC-001::000'],
      },
      {
        id: 'q-signs', at: 65.0, replayFrom: 55.1,
        q: 'Your child suddenly stares and does not answer when you speak. Could this be a seizure?',
        options: ['No, seizures always involve shaking', 'Yes, not all seizures involve falling or shaking'],
        answer: 1,
        explain: 'Seizures can look different. Staring, confusion and not answering can all be signs of a seizure.',
        src: ['CDC-001::003'],
      },
      {
        id: 'q-tonic', at: 104.5, replayFrom: 93.3,
        q: 'What usually happens in a tonic-clonic seizure?',
        options: ['A quick blink lasting a second', 'The body stiffens, then jerks rhythmically, for a few minutes', 'A feeling of déjà vu only'],
        answer: 1,
        explain: 'Tonic-clonic seizures cause stiffness, then rhythmic jerking, usually for a few minutes, and the child may be confused and tired afterwards.',
        src: ['CDC-002::006'],
      },
      {
        id: 'q-998', at: 120.9, replayFrom: 104.6,
        q: 'A seizure has lasted 6 minutes. What should you do?',
        options: ['Wait until it stops on its own', 'Call 998'],
        answer: 1,
        explain: 'A seizure lasting longer than five minutes is an emergency. Call 998.',
        src: ['CDC-002::009'],
      },
    ],
  },
};

export const fmtClock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
