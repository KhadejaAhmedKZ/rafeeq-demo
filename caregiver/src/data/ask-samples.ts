// WEB DEMO ONLY: pre-written Ask Rafeeq answers.
// The real app sends questions to the Python RAG server (Gemini + verified knowledge base), which can't run on
// GitHub Pages. For the demo, the six suggested questions get fixed answers written from the same verified
// knowledge-base passages the server would retrieve (ids in comments). Any other question gets the app's own
// "not connected" message. Fixed texts (disclaimer, forwarded) are copied from the server's qa.py.
import type { AskStatus, Source } from './ask';

type Sample = { status: AskStatus; en: string; ar: string; sources: Source[] };

const DISCLAIMER = {
  en: "This information is for education only and does not replace advice from your child's doctor. In an emergency call 998.",
  ar: 'هذه المعلومات للتثقيف فقط ولا تغني عن استشارة طبيب طفلك. في حالات الطوارئ اتصل بالرقم 998.',
};
const FORWARDED = {
  en: "I couldn't find a reliable answer to this in Rafeeq's verified material, so I've sent your question to your child's neurologist. You'll be notified when they reply.",
  ar: 'لم أجد إجابة موثوقة لهذا السؤال في المصادر المعتمدة في رفيق، لذلك أرسلت سؤالك إلى طبيب الأعصاب المعالج لطفلك. سيصلك إشعار عند الرد.',
};

const CDC_FIRST_AID: Source = { n: 1, title: 'First Aid for Seizures', org: 'CDC', url: 'https://www.cdc.gov/epilepsy/first-aid-for-seizures/index.html' };
const KHNZ_PLAN: Source = { n: 2, title: 'What to do if your child is having a seizure (first aid plan)', org: 'KidsHealth NZ', url: 'https://kidshealth.org.nz/sites/kidshealth/files/Seizure%20First%20Aid%20Plan%20-%20Text%20V2.2.pdf' };

// Keys are the English suggested questions (SUGGESTED in ask.ts) and their Arabic translations (i18n-ar.ts).
const SAMPLES: Record<string, Sample> = {
  // CDC-003::003, CDC-003::004, KHNZ-002::000
  'What do I do during a seizure?': {
    status: 'answered',
    en: 'Stay calm and stay with your child [1][2].\n• Start timing the seizure, and video it if you can [2].\n• Clear the space around them and move hard or sharp objects away [1].\n• Gently turn them onto one side with the mouth pointing to the ground to keep the airway clear, and put something soft and flat under their head [1].\n• Loosen anything around the neck and take off glasses [1].\n• If the seizure lasts more than 5 minutes, call 998 [1][2].\nWhen it is over, keep them in the recovery position and let them rest somewhere calm and quiet until they are back to normal [2].',
    ar: 'حافظ على هدوئك وابقَ مع طفلك [1][2].\n• ابدأ بحساب مدة النوبة، وصوّرها بالفيديو إن استطعت [2].\n• أفسح المكان حوله وأبعد الأشياء الصلبة أو الحادة [1].\n• أدِره برفق على أحد جانبيه بحيث يكون فمه متجهًا نحو الأرض ليبقى مجرى الهواء مفتوحًا، وضع شيئًا لينًا ومسطحًا تحت رأسه [1].\n• فكّ أي شيء حول رقبته وانزع نظارته [1].\n• إذا استمرت النوبة أكثر من 5 دقائق، اتصل بالرقم 998 [1][2].\nعندما تنتهي النوبة، أبقِه في وضعية الإفاقة ودعه يرتاح في مكان هادئ حتى يعود إلى طبيعته [2].',
    sources: [CDC_FIRST_AID, KHNZ_PLAN],
  },
  // CDC-003::005
  'When should I call an ambulance?': {
    status: 'answered',
    en: 'Most seizures don’t need emergency help, but call 998 if [1]:\n• the seizure lasts longer than 5 minutes\n• another seizure starts soon after the first one\n• your child has trouble breathing or waking up after the seizure\n• your child is injured during the seizure\n• the seizure happens in water\nAlso call if it is a first-ever seizure [1].',
    ar: 'معظم النوبات لا تحتاج إلى مساعدة طارئة، لكن اتصل بالرقم 998 إذا [1]:\n• استمرت النوبة أكثر من 5 دقائق\n• بدأت نوبة أخرى بعد الأولى بوقت قصير\n• واجه طفلك صعوبة في التنفس أو في الاستيقاظ بعد النوبة\n• أصيب طفلك أثناء النوبة\n• حدثت النوبة في الماء\nواتصل أيضًا إذا كانت أول نوبة على الإطلاق [1].',
    sources: [CDC_FIRST_AID],
  },
  // YE-003::000, YE-003::001, YE-003::003
  'What can trigger seizures in children?': {
    status: 'answered',
    en: 'Common seizure triggers in children include poor sleep, missed medication and flickering lights (photosensitivity) [1].\nMissing even one dose of anti-seizure medicine can lead to a seizure, so give it regularly at the right dose and time [1].\nTriggers are different for every child. Learning your child’s triggers and avoiding them where you can may help them have fewer seizures [1].',
    ar: 'من محفزات النوبات الشائعة لدى الأطفال: قلة النوم، ونسيان الدواء، والأضواء الوامضة (الحساسية للضوء) [1].\nقد يؤدي نسيان جرعة واحدة فقط من دواء النوبات إلى حدوث نوبة، لذا أعطه بانتظام بالجرعة الصحيحة وفي الوقت الصحيح [1].\nتختلف المحفزات من طفل لآخر. معرفة محفزات طفلك وتجنبها قدر الإمكان قد تساعده على تقليل النوبات [1].',
    sources: [{ n: 1, title: 'Seizure triggers', org: 'Young Epilepsy', url: 'https://www.youngepilepsy.org.uk/node/1876' }],
  },
  // KHNZ-003::015, CDC-003::004, KHNZ-002::000
  'How do I use the recovery position?': {
    status: 'answered',
    en: 'Once the jerking stops, turn your child gently onto one side with the mouth pointing to the ground. This keeps the airway clear [1].\nPut something soft and flat under their head [1].\nStay with them. When they are able, move them to a calm, quiet space until they are back to normal, then record the seizure in your seizure diary [2].',
    ar: 'عندما تتوقف الحركات، أدِر طفلك برفق على أحد جانبيه بحيث يكون فمه متجهًا نحو الأرض. هذا يبقي مجرى الهواء مفتوحًا [1].\nضع شيئًا لينًا ومسطحًا تحت رأسه [1].\nابقَ معه. وعندما يستطيع، انقله إلى مكان هادئ حتى يعود إلى طبيعته، ثم سجّل النوبة في مذكرة النوبات [2].',
    sources: [CDC_FIRST_AID, { n: 2, title: 'Emergency epileptic seizure medicine', org: 'KidsHealth NZ', url: 'https://www.kidshealth.org.nz/epilepsy/emergency-epileptic-seizure-medicine' }],
  },
  // No passage about swimming in the knowledge base: the server forwards it to the neurologist.
  'Is it safe for my child to swim?': { status: 'forwarded', en: FORWARDED.en, ar: FORWARDED.ar, sources: [] },
  // CDC-005::002, CDC-005::003, CDC-005::005
  'What should my child’s school know?': {
    status: 'answered',
    en: 'Children with epilepsy are safer at school when teachers, nurses, bus drivers and other staff learn about epilepsy [1].\nThe school nurse should have a seizure action plan for your child that includes [1]:\n• seizure triggers, if known\n• what to expect during a seizure\n• seizure first aid steps\n• instructions for rescue medicines\n• contact details for you and your child’s doctors\nStaff can also be trained to recognise seizures and give seizure first aid [1].',
    ar: 'يكون الأطفال المصابون بالصرع أكثر أمانًا في المدرسة عندما يتعلم المعلمون والممرضون وسائقو الحافلات وبقية الموظفين عن الصرع [1].\nيجب أن تكون لدى ممرضة المدرسة خطة للتعامل مع نوبات طفلك تشمل [1]:\n• محفزات النوبات إن كانت معروفة\n• ما يمكن توقعه أثناء النوبة\n• خطوات الإسعاف الأولي للنوبة\n• تعليمات أدوية الإنقاذ\n• بيانات التواصل معك ومع أطباء طفلك\nويمكن أيضًا تدريب الموظفين على التعرف على النوبات وتقديم الإسعاف الأولي لها [1].',
    sources: [{ n: 1, title: 'Guidance for Schools', org: 'CDC', url: 'https://www.cdc.gov/epilepsy/php/guidance-for-schools/' }],
  },
};

// Arabic forms of the suggested questions, as shown in the Arabic app.
const AR_KEYS: Record<string, string> = {
  'ماذا أفعل أثناء النوبة؟': 'What do I do during a seizure?',
  'هل السباحة آمنة لطفلي؟': 'Is it safe for my child to swim?',
};

export function sampleAnswer(q: string, lang: 'en' | 'ar') {
  const s = SAMPLES[q] ?? SAMPLES[AR_KEYS[q] ?? ''];
  if (!s) return null;
  const text = lang === 'ar' ? s.ar : s.en;
  return {
    status: s.status,
    text, // the disclaimer is shown separately, like the server's reply
    sources: s.sources,
    disclaimer: DISCLAIMER[lang],
    language: lang,
  };
}
