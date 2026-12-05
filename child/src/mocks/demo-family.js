/**
 * MOCK DATA: one demo family, used by every screen until the real API exists.
 *
 * Names are stored per language so Arabic screens show Arabic names
 * (mixing "Sara" into Arabic text puts punctuation in odd places).
 *
 * Demo sign-in details (shown on the sign-in screens as hints):
 *   child PIN ............ 1234
 *   grown-up email ....... mama@rafeeq.demo
 *   grown-up password .... rafeeq123
 *   MFA code ............. 123456
 *   grown-up PIN ......... 0000   (to leave child mode)
 *
 * TODO: delete this file once sign-in uses Supabase and data comes from the API.
 */
export const DEMO = {
  child: {
    id: 'demo-child',
    name: { en: 'Sara', ar: 'سارة' },
    pin: '1234',
  },
  caregiver: {
    name: { en: 'Mama', ar: 'ماما' },
    email: 'mama@rafeeq.demo',
    password: 'rafeeq123',
    mfaCode: '123456',
    pin: '0000',
  },
};

/** Pick the right language from a { en, ar } value; plain strings pass through. */
export function localize(value, language) {
  if (value && typeof value === 'object') return value[language] ?? value.en;
  return value;
}
