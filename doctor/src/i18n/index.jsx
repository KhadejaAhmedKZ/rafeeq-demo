/**
 * English / Arabic / Urdu for the dashboard. Switching is instant (GFR-02):
 * the page direction flips to right-to-left for Arabic and Urdu and every
 * label updates without a reload.
 * Numbers always use Western digits, as in the mobile app.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { ar } from "./ar";
import { en } from "./en";
import { ur } from "./ur";

const DICTIONARIES = { en, ar, ur };
const RTL_LANGUAGES = ["ar", "ur"];
/** Intl locales, always with Western digits (-u-nu-latn). */
const DATE_LOCALES = { en: "en-GB", ar: "ar-AE-u-nu-latn", ur: "ur-PK-u-nu-latn" };
const RELATIVE_LOCALES = { en: "en", ar: "ar-u-nu-latn", ur: "ur-u-nu-latn" };
/** Minute and second units for durations, e.g. "1 m 52 s". */
const DURATION_UNITS = { en: ["m", "s"], ar: ["د", "ث"], ur: ["منٹ", "سیکنڈ"] };
/**
 * The demo data only has { en, ar } names. Urdu is written in the same script,
 * so Urdu shows the Arabic-script value until the data has its own `ur`.
 */
const DATA_FALLBACK = { en: [], ar: [], ur: ["ar"] };
const STORAGE_KEY = "rafeeq.web.language";
const LanguageContext = createContext(null);

function readSavedLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved in DICTIONARIES ? saved : "en";
  } catch {
    return "en";
  }
}

function makeFormatters(lang) {
  const locale = DATE_LOCALES[lang];
  const cache = new Map();
  const fmt = (options) => {
    const key = JSON.stringify(options);
    if (!cache.has(key)) cache.set(key, new Intl.DateTimeFormat(locale, options));
    return cache.get(key);
  };
  const asDate = (value) =>
    value instanceof Date ? value : new Date(value.length === 10 ? `${value}T00:00` : value);
  const relative = new Intl.RelativeTimeFormat(RELATIVE_LOCALES[lang], {
    numeric: "auto",
  });
  return {
    date: (v) => fmt({ day: "numeric", month: "short", year: "numeric" }).format(asDate(v)),
    shortDate: (v) => fmt({ day: "numeric", month: "short" }).format(asDate(v)),
    dayHeader: (v) => fmt({ weekday: "short", day: "numeric", month: "short" }).format(asDate(v)),
    time: (v) => fmt({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(asDate(v)),
    dateTime: (v) =>
      fmt({
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(asDate(v)),
    /** "3 days ago", counted from the demo's "today". */
    daysAgo: (v, todayDate) => {
      const diff = Math.round((asDate(v.slice(0, 10)) - todayDate) / 86400000);
      return relative.format(diff, "day");
    },
    duration: (seconds) => {
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      const [mu, su] = DURATION_UNITS[lang];
      return m ? (s ? `${m} ${mu} ${s} ${su}` : `${m} ${mu}`) : `${s} ${su}`;
    },
  };
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readSavedLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = RTL_LANGUAGES.includes(lang) ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private windows can block storage; the switch still works for this visit.
    }
  }, []);

  const value = useMemo(() => {
    const dict = DICTIONARIES[lang];
    /** t("key", { name: "Huda" }) fills in {name}. Falls back to English, then the key. */
    const t = (key, vars) => {
      let text = dict[key] ?? en[key] ?? key;
      if (vars)
        for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v));
      return text;
    };
    /** Picks the right language from a { en, ar } value in the data. */
    const pick = (value) => {
      if (!value || typeof value !== "object") return value;
      for (const code of [lang, ...DATA_FALLBACK[lang]]) if (value[code] != null) return value[code];
      return value.en;
    };
    return {
      lang,
      setLang,
      t,
      pick,
      isRtl: RTL_LANGUAGES.includes(lang),
      fmt: makeFormatters(lang),
    };
  }, [lang, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
  return ctx;
}
