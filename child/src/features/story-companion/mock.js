/**
 * MOCK story companion. The real version sends the worry to the API, which
 * runs the safety check and asks the language model for a story.
 *
 * Here we pick a ready-made story by topic so the screens can be demoed.
 * Stories exist in English and Arabic; {name} is replaced with the child's name.
 * (Written for the demo child, Sara, so they use "she" / feminine Arabic.)
 */

export const STORY_TEMPLATES = {
  school: {
    en: {
      title: '{name} and the Kind Classroom',
      paragraphs: [
        '{name} walked into class wearing her bravest smile. In her pocket was a tiny star that only she could see.',
        'When she started to feel wobbly, the star began to glow. Her friend Noor sat down beside her and said, “I am staying right here with you.”',
        'Soon the whole class knew how to help. Nobody laughed. They called {name} the bravest hero in Grade 2.',
      ],
    },
    ar: {
      title: '{name} والصفّ اللطيف',
      paragraphs: [
        'دخلت {name} إلى الصفّ وهي تبتسم أشجع ابتسامة. وفي جيبها نجمة صغيرة لا يراها أحد غيرها.',
        'وعندما بدأت تشعر بالدوار، أخذت النجمة تتوهّج. جلست صديقتها نور بجانبها وقالت: «سأبقى هنا معكِ.»',
        'وسرعان ما عرف الصفّ كلّه كيف يساعد. لم يضحك أحد، وصار الجميع ينادون {name} أشجع بطلة في الصفّ الثاني.',
      ],
    },
  },
  bedtime: {
    en: {
      title: '{name} and the Night Lantern',
      paragraphs: [
        'When the lights went out, {name} held a small lantern shaped like a star. It glowed soft and warm, like a hug.',
        'Rafeeq whispered, “I will keep watch while you rest. Mama is just down the hall.”',
        '{name} took three slow breaths, counted the stars on the ceiling, and drifted into a calm, cosy sleep.',
      ],
    },
    ar: {
      title: '{name} وفانوس الليل',
      paragraphs: [
        'عندما أُطفئت الأنوار، أمسكت {name} فانوسًا صغيرًا على شكل نجمة. كان يضيء بنور دافئ وناعم مثل العناق.',
        'همس رفيق: «سأبقى ساهرًا وأنتِ ترتاحين. ماما قريبة منكِ في الغرفة المجاورة.»',
        'أخذت {name} ثلاثة أنفاس بطيئة، وعدّت النجوم على السقف، ثم غفت في نوم هادئ ودافئ.',
      ],
    },
  },
  test: {
    en: {
      title: '{name} and the Big Test',
      paragraphs: [
        'The big test was tomorrow, and {name}’s tummy felt full of butterflies.',
        'Rafeeq said, “Butterflies mean you care. Let’s give each one a job.” One held her pencil steady. One reminded her to drink water. One sang softly when a question looked hard.',
        'In the morning, {name} read each question slowly. When she finished, the butterflies cheered. She had done her very best, and that was more than enough.',
      ],
    },
    ar: {
      title: '{name} والاختبار الكبير',
      paragraphs: [
        'كان الاختبار الكبير غدًا، وشعرت {name} وكأنّ في بطنها فراشات كثيرة.',
        'قال رفيق: «الفراشات تعني أنكِ تهتمّين. لنُعطِ كلّ فراشة مهمّة.» فراشة تمسك القلم بثبات، وفراشة تذكّرها بشرب الماء، وفراشة تغنّي بهدوء عندما يبدو السؤال صعبًا.',
        'وفي الصباح، قرأت {name} كلّ سؤال على مهل. وعندما انتهت، صفّقت الفراشات فرحًا. لقد بذلت أفضل ما عندها، وهذا أكثر من كافٍ.',
      ],
    },
  },
  doctor: {
    en: {
      title: '{name} and the Gentle Doctor',
      paragraphs: [
        '{name} sat in the waiting room, holding her teddy bear tight.',
        'The doctor smiled and showed her the little stickers for the brain test. “They just listen,” she said, “like a seashell listens to the sea.”',
        '{name} lay very still, like a sleepy cat. When it was over, she got a gold star sticker and a big hug from Mama.',
      ],
    },
    ar: {
      title: '{name} والطبيبة اللطيفة',
      paragraphs: [
        'جلست {name} في غرفة الانتظار وهي تحضن دبّها الصغير بقوّة.',
        'ابتسمت الطبيبة وأرتها الملصقات الصغيرة الخاصة بفحص الدماغ، وقالت: «إنها تستمع فقط، كما تستمع الصدفة إلى البحر.»',
        'استلقت {name} بهدوء مثل قطّة نعسانة. وعندما انتهى الفحص، حصلت على ملصق نجمة ذهبية وعناق كبير من ماما.',
      ],
    },
  },
  general: {
    en: {
      title: '{name} the Brave Explorer',
      paragraphs: [
        '{name} had a worry that felt as big as a mountain.',
        'So she put on her bravest boots, and Rafeeq lit the path. With every step, the mountain got a little smaller.',
        'At the top, {name} looked back and smiled. The worry was still there, but now it was small enough to carry, and she was not carrying it alone.',
      ],
    },
    ar: {
      title: '{name} المستكشفة الشجاعة',
      paragraphs: [
        'كان لدى {name} قلق يبدو كبيرًا مثل الجبل.',
        'فلبست حذاءها الأشجع، وأضاء رفيق الطريق. ومع كلّ خطوة، صار الجبل أصغر قليلًا.',
        'وفي القمّة، نظرت {name} إلى الوراء وابتسمت. ما زال القلق موجودًا، لكنه صار صغيرًا يمكن حمله، ولم تعد تحمله وحدها.',
      ],
    },
  },
};

export const TOPICS = ['school', 'bedtime', 'test', 'doctor'];

const TOPIC_WORDS = {
  school: ['school', 'class', 'friend', 'laugh', 'teacher', 'مدرس', 'صف', 'أصدقاء', 'صديق', 'يضحك', 'معلم'],
  bedtime: ['night', 'sleep', 'bed', 'dark', 'نوم', 'أنام', 'ليل', 'ظلام'],
  test: ['test', 'exam', 'quiz', 'اختبار', 'امتحان'],
  doctor: ['doctor', 'hospital', 'eeg', 'needle', 'طبيب', 'مستشفى', 'دكتور'],
};

/** Pick a story topic from the worry text (mock "AI"). */
export function guessTopic(text) {
  const lower = text.toLowerCase();
  for (const topic of TOPICS) {
    if (TOPIC_WORDS[topic].some((word) => lower.includes(word))) return topic;
  }
  return 'general';
}

/**
 * MOCK safety check. The real one runs on the server (sentiment analysis plus
 * a moderation model) and alerts the caregiver. Never rely on a word list.
 */
const SAFETY_WORDS = [
  'hurt myself',
  'kill',
  'want to die',
  'hits me',
  'hit me',
  'hate myself',
  'أؤذي نفسي',
  'أموت',
  'يضربني',
  'أكره نفسي',
];

export function needsGrownUp(text) {
  const lower = text.toLowerCase();
  return SAFETY_WORDS.some((phrase) => lower.includes(phrase));
}

/** A story already in the library, so "My last story" has something to show. */
export const SEED_STORY = { id: 'demo-story', topic: 'school', createdAt: '2026-10-28T18:00:00Z' };
