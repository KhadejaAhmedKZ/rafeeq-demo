// Voice for Ask Rafeeq: speech-to-text for questions, text-to-speech for answers.
//
// Speech-to-text uses expo-speech-recognition (the phone's own recognizer, or the browser's on web).
// It needs a development build on phones: in Expo Go the native module is missing, so we detect
// that and the screen falls back to typing / keyboard dictation instead of crashing.
// Text-to-speech uses expo-speech, which works everywhere, Expo Go included.
import * as Speech from 'expo-speech';

type SR = typeof import('expo-speech-recognition');
let sr: SR | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  sr = require('expo-speech-recognition');
} catch {
  sr = null; // Expo Go: native module not included
}

export type VoiceLang = 'en-US' | 'ar-AE';

export function voiceInputAvailable(): boolean {
  try {
    return !!sr && sr.ExpoSpeechRecognitionModule.isRecognitionAvailable();
  } catch {
    return false;
  }
}

type Handlers = {
  onPartial: (text: string) => void;
  onFinal: (text: string) => void;
  onEnd: () => void;
  onError: (code: string, message?: string) => void;
};

/** Starts listening. Resolves to a controller, or null if it couldn't start (handlers.onError explains why). */
export async function startListening(lang: VoiceLang, h: Handlers) {
  if (!sr) { h.onError('unavailable'); return null; }
  const M = sr.ExpoSpeechRecognitionModule;
  try {
    const perm = await M.requestPermissionsAsync();
    if (!perm.granted) { h.onError('not-allowed'); return null; }
  } catch {
    h.onError('unavailable'); return null;
  }
  const subs = [
    M.addListener('result', (e) => {
      const text = e?.results?.[0]?.transcript ?? '';
      if (e?.isFinal) h.onFinal(text); else h.onPartial(text);
    }),
    M.addListener('error', (e) => h.onError(e?.error ?? 'unknown', e?.message)),
    M.addListener('end', () => { h.onEnd(); subs.forEach((s) => s?.remove?.()); }),
  ];
  try {
    M.start({ lang, interimResults: true, continuous: false, addsPunctuation: true });
  } catch (err) {
    subs.forEach((s) => s?.remove?.());
    h.onError('start-failed', String(err));
    return null;
  }
  return {
    stop: () => { try { M.stop(); } catch { /* already stopped */ } },
    cancel: () => { try { M.abort(); } catch { /* already stopped */ } },
  };
}

// ---------- Reading answers aloud ----------

export function speak(text: string, lang: VoiceLang, onDone?: () => void) {
  Speech.stop();
  Speech.speak(text, { language: lang, rate: 0.95, onDone, onStopped: onDone, onError: onDone });
}

export function stopSpeaking() {
  Speech.stop();
}

export function errorMessage(code: string) {
  switch (code) {
    case 'not-allowed': return 'Microphone access is off. Allow it in your phone settings to ask by voice.';
    case 'no-speech':
    case 'nomatch': return "I didn't catch that. Tap the microphone and try again.";
    case 'audio-capture': return "Couldn't use the microphone. Check that no other app is using it and try again.";
    case 'network': return 'Voice needs an internet connection on this phone. Try again or type your question.';
    case 'language-not-supported': return "This language isn't available for voice on this phone yet.";
    case 'unavailable':
    case 'service-not-allowed': return 'unavailable';
    default: return 'Voice stopped unexpectedly. Try again or type your question.';
  }
}
