/**
 * App language (English / Arabic).
 *
 *   const { language, isRtl, setLanguage, t } = useLanguage();
 *
 * For now the choice lives in memory. Later it is saved to the user's profile.
 *
 * Right-to-left is handled per component (text alignment, row direction)
 * so switching is instant. Full app-wide RTL (I18nManager.forceRTL) needs an
 * app restart and comes with the i18n setup in the foundation work.
 */
import { createContext, useContext, useMemo, useState } from 'react';


import { translate } from '@/i18n';

// Web demo: remember the language in the browser so a page refresh keeps it.
const LANG_KEY = 'rafeeq.child.language';
const savedLanguage = (fallback) => {
  try { return globalThis.localStorage?.getItem(LANG_KEY) || fallback; } catch { return fallback; }
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children, initialLanguage = 'en' }) {
  const [language, setLanguageState] = useState(() => savedLanguage(initialLanguage));
  const setLanguage = (next) => {
    try { globalThis.localStorage?.setItem(LANG_KEY, next); } catch { /* storage blocked */ }
    setLanguageState(next);
  };

  const value = useMemo(
    () => ({
      language,
      isRtl: language === 'ar',
      setLanguage,
      t: (key, values) => translate(language, key, values),
    }),
    [language],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used inside <LanguageProvider>');
  }
  return context;
}
