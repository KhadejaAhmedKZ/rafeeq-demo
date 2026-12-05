// Ask Rafeeq: caregiver Q&A, answered by the Rafeeq RAG server (knowledge_base/server.py).
//
// The server runs the full pipeline from qa.py: emergency check, treatment check, retrieval from the
// verified knowledge base, Gemini, and the safety layer. It returns one of three statuses:
//   answered  - an answer built only from the sources, with numbered citations
//   forwarded - not answerable from the sources (or about this child's treatment): sent to the neurologist
//   emergency - fixed first-aid guidance with 998, no AI involved
//
// Where the server is:
//   1. EXPO_PUBLIC_RAFEEQ_RAG_URL in the app's .env, e.g. http://192.168.1.20:8000   (optional)
//   2. otherwise the computer running `npx expo start` (found automatically), port 8000
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { createStore, uid } from './store';
import { messagesStore } from './messages';
import { sampleAnswer } from './ask-samples';
import { getLang } from '../lib/i18n';

export type Source = { n: number; title: string; org?: string; url?: string | null };
export type AskStatus = 'answered' | 'forwarded' | 'emergency' | 'error';
export type AskMessage = {
  id: string;
  from: 'me' | 'rafeeq';
  text: string;
  status?: AskStatus;
  sources?: Source[];
  disclaimer?: string;
  language?: 'en' | 'ar';
  question?: string; // for "Try again" on errors
};

export const SUGGESTED = [
  'What do I do during a seizure?',
  'When should I call an ambulance?',
  'What can trigger seizures in children?',
  'How do I use the recovery position?',
  'Is it safe for my child to swim?',
  'What should my child’s school know?',
];

const PORT = 8000;

export function serverUrl(): string | null {
  const env = process.env.EXPO_PUBLIC_RAFEEQ_RAG_URL;
  if (env) return env.replace(/\/+$/, '').replace(/\/ask$/, '');
  // Web demo on GitHub Pages: no server next to the page, so only use one when EXPO_PUBLIC_RAFEEQ_RAG_URL is set.
  if (Platform.OS === 'web' && typeof window !== 'undefined' && !/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return null;
  if (Platform.OS === 'web' && typeof window !== 'undefined') return `${window.location.protocol}//${window.location.hostname}:${PORT}`;
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return host ? `http://${host}:${PORT}` : null;
}

// ---------- offline safety net ----------
// If the server can't be reached, an emergency question still gets first-aid guidance immediately.
// Same wording as the server's fixed emergency text (qa.py TEXT[...]["emergency"]).
const EMERGENCY = /\b(seizing|(having|in) a seizure (now|right now)|seizure (now|right now|won'?t stop|isn'?t stopping|is not stopping|not stopping)|(not|isn'?t|stopped) breathing|turning blue|lips? (are |is )?blue|won'?t wake( up)?|unconscious|another seizure (now|again))\b|تشنج الآن|نوبة الآن|النوبة (لا|لم) تتوقف|لا يتنفس|توقف عن التنفس|يزرق|لا يستيقظ|فاقد الوعي/i;

const OFFLINE_EMERGENCY = {
  en: 'This may be an emergency.\n• Call 998 now if the seizure lasts more than 5 minutes, your child is not breathing normally, looks blue, is injured, or has another seizure straight after.\n• Stay with your child, time the seizure, and move hard or sharp objects away.\n• Do not hold them down and do not put anything in their mouth.\n• If they have rescue medicine, give it as written in their seizure action plan.\n• When the jerking stops, roll them onto their side (recovery position).',
  ar: 'قد تكون هذه حالة طارئة.\n• اتصل بالرقم 998 فورًا إذا استمرت النوبة أكثر من 5 دقائق، أو كان طفلك لا يتنفس بشكل طبيعي، أو ظهر لون أزرق حول فمه، أو أصيب، أو تبعتها نوبة أخرى مباشرة.\n• ابقَ مع طفلك، واحسب مدة النوبة، وأبعد الأشياء الصلبة أو الحادة.\n• لا تمسكه بقوة ولا تضع أي شيء في فمه.\n• إذا كان لديه دواء إنقاذ، أعطه كما هو مكتوب في خطة النوبات الخاصة به.\n• عندما تتوقف الحركات، ضعه على جنبه (وضعية الإفاقة).',
};

const isArabic = (t: string) => /[؀-ۿ]/.test(t);

// ---------- store ----------
export const askStore = createStore<AskMessage[]>([], 'ask');
export const askBusy = createStore(false);

/** Forwarded questions also appear in the Contact Doctor chat, so the caregiver can follow the reply. */
function addToDoctorChat(question: string) {
  messagesStore.set((l) => [...l, { id: uid('m'), from: 'me', text: question, at: new Date().toISOString(), via: 'ask', status: 'sent' }]);
}

export async function ask(question: string) {
  const q = question.trim();
  if (!q || askBusy.get()) return;
  askStore.set((l) => [...l, { id: uid('q'), from: 'me', text: q }]);
  askBusy.set(true);
  const reply = await fetchAnswer(q);
  askStore.set((l) => [...l, { ...reply, id: uid('a'), from: 'rafeeq' }]);
  if (reply.status === 'forwarded') addToDoctorChat(q);
  askBusy.set(false);
}

async function fetchAnswer(q: string): Promise<Omit<AskMessage, 'id' | 'from'>> {
  const lang: 'en' | 'ar' = isArabic(q) ? 'ar' : 'en';
  const base = serverUrl();
  // Web demo: if the server isn't set or can't be reached, the suggested questions get pre-written answers (ask-samples.ts).
  const sample = sampleAnswer(q, isArabic(q) ? 'ar' : getLang());
  const fail = (text: string) => (EMERGENCY.test(q)
    ? { status: 'emergency' as const, text: OFFLINE_EMERGENCY[lang], language: lang, sources: [] }
    : sample ?? { status: 'error' as const, text, language: lang, question: q });

  if (!base) {
    if (sample) await new Promise((r) => setTimeout(r, 1200)); // same "Searching…" moment as a real answer
    return fail("Ask Rafeeq isn't connected to its knowledge base yet.");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    const res = await fetch(`${base}/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q, caregiver_id: 'sara', child_id: 'lina' }),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return fail(data?.error === 'daily_limit'
        ? 'Rafeeq has reached today’s question limit. Please try again tomorrow, or message Dr. Aisha.'
        : 'Rafeeq’s knowledge base is busy right now. Please try again in a moment.');
    }
    return {
      status: data.status as AskStatus,
      text: String(data.answer ?? ''),
      sources: Array.isArray(data.sources) ? data.sources : [],
      disclaimer: data.disclaimer,
      language: data.language === 'ar' ? 'ar' : 'en',
    };
  } catch {
    return fail('Can’t reach Rafeeq’s knowledge base. Check that the Rafeeq server is running on your computer and that your phone is on the same Wi-Fi.');
  } finally {
    clearTimeout(timer);
  }
}
