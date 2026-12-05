import { auth } from './auth';
import { child } from './child';
import { stories } from './stories';
import { world } from './world';

const dictionaries = {
  en: { ...child.en, ...auth.en, ...stories.en, ...world.en },
  ar: { ...child.ar, ...auth.ar, ...stories.ar, ...world.ar },
};

/** Look up a key; falls back to English, then to the key itself. */
export function translate(language, key, values) {
  const text = dictionaries[language]?.[key] ?? dictionaries.en[key] ?? key;
  if (!values) return text;
  return text.replace(/\{(\w+)\}/g, (match, name) => String(values[name] ?? match));
}
