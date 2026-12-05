import React from 'react';
import { Platform, Text as RNText, TextInput as RNTextInput } from 'react-native';
import { settingsStore, updateSettings } from '../data/settings';
import { AR, AR_PATTERNS } from './i18n-ar';

/*
 * App language. One setting (More → Language, or the EN/عربي switch in Learn) changes every screen.
 * All on-screen text goes through `Text` below, which looks the English up in the Arabic dictionary
 * (exact text first, then templates with changing parts like "6 of 28", then word-level fallbacks
 * for dates and times).
 */
export type Lang = 'en' | 'ar';
export const useLang = (): Lang => settingsStore.use().language;
export const getLang = (): Lang => settingsStore.get().language;
export const setLang = (l: Lang) => updateSettings({ language: l });
export const isRTL = () => getLang() === 'ar';

// Web preview: open any page with ?lang=ar to start in Arabic.
if (Platform.OS === 'web' && typeof window !== 'undefined' && /[?&]lang=ar\b/.test(window.location.search)) {
  setTimeout(() => setLang('ar'), 0);
}

/** One-letter weekday labels, Sunday first. */
export const dayLetters = (lang: Lang = getLang()) => (lang === 'ar' ? ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S']);

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
let compiledCache: { re: RegExp; order: number[]; ar: string; fixed: number }[] | null = null;
const compile = () => AR_PATTERNS.map(([en, ar]) => {
  const parts = en.split(/\{(\d+)\}/);
  let re = '^';
  const order: number[] = [];
  parts.forEach((p, i) => {
    if (i % 2 === 0) re += esc(p);
    else { re += '([\\s\\S]+?)'; order.push(Number(p)); }
  });
  return { re: new RegExp(`${re}$`), order, ar, fixed: en.replace(/\{\d+\}/g, '').length };
}).filter((p) => p.fixed >= 2).sort((a, b) => b.fixed - a.fixed);
const patterns = () => (compiledCache ??= compile());

const TOKENS: [RegExp, string][] = [
  [/\bJanuary\b/g, 'يناير'], [/\bFebruary\b/g, 'فبراير'], [/\bMarch\b/g, 'مارس'], [/\bApril\b/g, 'أبريل'],
  [/\bJune\b/g, 'يونيو'], [/\bJuly\b/g, 'يوليو'], [/\bAugust\b/g, 'أغسطس'], [/\bSeptember\b/g, 'سبتمبر'],
  [/\bOctober\b/g, 'أكتوبر'], [/\bNovember\b/g, 'نوفمبر'], [/\bDecember\b/g, 'ديسمبر'],
  [/\bJan\b/g, 'يناير'], [/\bFeb\b/g, 'فبراير'], [/\bMar\b/g, 'مارس'], [/\bApr\b/g, 'أبريل'], [/\bMay\b/g, 'مايو'],
  [/\bJun\b/g, 'يونيو'], [/\bJul\b/g, 'يوليو'], [/\bAug\b/g, 'أغسطس'], [/\bSep\b/g, 'سبتمبر'], [/\bOct\b/g, 'أكتوبر'],
  [/\bNov\b/g, 'نوفمبر'], [/\bDec\b/g, 'ديسمبر'],
  [/\bSunday\b/g, 'الأحد'], [/\bMonday\b/g, 'الاثنين'], [/\bTuesday\b/g, 'الثلاثاء'], [/\bWednesday\b/g, 'الأربعاء'],
  [/\bThursday\b/g, 'الخميس'], [/\bFriday\b/g, 'الجمعة'], [/\bSaturday\b/g, 'السبت'],
  [/\bSun\b/g, 'الأحد'], [/\bMon\b/g, 'الاثنين'], [/\bTue\b/g, 'الثلاثاء'], [/\bWed\b/g, 'الأربعاء'],
  [/\bThu\b/g, 'الخميس'], [/\bFri\b/g, 'الجمعة'], [/\bSat\b/g, 'السبت'],
  [/\bToday\b/g, 'اليوم'], [/\bYesterday\b/g, 'أمس'], [/\bTomorrow\b/g, 'غدًا'],
  [/\s?AM\b/gi, ' ص'], [/\s?PM\b/gi, ' م'], [/\band\b/g, 'و'], [/\bmonths\b/g, 'أشهر'], [/\bdays\b/g, 'أيام'], [/\bseconds\b/g, 'ثانية'], [/\bminutes\b/g, 'دقائق'], [/\bhours\b/g, 'ساعات'], [/\bmin\b/g, 'د'], [/\bmins\b/g, 'د'], [/\bh\b/g, 'س'], [/\bs\b/g, 'ث'],
];

const cache = new Map<string, string>();

function lookup(s: string): string | undefined {
  if (AR[s] !== undefined) return AR[s];
  const cap = s.charAt(0).toUpperCase() + s.slice(1);
  if (AR[cap] !== undefined) return AR[cap];
  if (s === s.toUpperCase()) {
    const t = s.charAt(0) + s.slice(1).toLowerCase();
    if (AR[t] !== undefined) return AR[t];
  }
  return undefined;
}

/** Translate one piece of English UI text (returns it unchanged in English mode or if unknown). */
export function tr(input: string, lang: Lang = getLang()): string {
  if (lang !== 'ar' || !input || !/[A-Za-z]/.test(input)) return input;
  const hit = cache.get(input);
  if (hit !== undefined) return hit;
  const lead = input.match(/^\s*/)![0];
  const trail = input.match(/\s*$/)![0];
  const s = input.trim();
  let out = lookup(s);
  if (out === undefined) {
    for (const p of patterns()) {
      const m = p.re.exec(s);
      if (!m) continue;
      const vals: string[] = [];
      p.order.forEach((n, i) => { vals[n] = tr(m[i + 1], lang); });
      out = p.ar.replace(/\{(\d+)\}/g, (_, n) => vals[Number(n)] ?? '');
      break;
    }
  }
  if (out === undefined) {
    // Several sentences or lines: translate each.
    const pieces = s.split(/(\n|(?<=[.!?])\s+|\s·\s)/);
    if (pieces.length > 1) {
      const t = pieces.map((x) => (/^(\n|\s+|\s·\s)$/.test(x) ? x : tr(x, lang))).join('');
      if (t !== s) out = t;
    }
  }
  if (out === undefined) {
    let t = s;
    for (const [re, ar] of TOKENS) t = t.replace(re, ar);
    out = t;
  }
  const res = lead + out + trail;
  cache.set(input, res);
  return res;
}

function trNode(children: React.ReactNode, lang: Lang): React.ReactNode {
  if (typeof children === 'string') return tr(children, lang);
  if (Array.isArray(children)) {
    if (children.every((c) => typeof c === 'string' || typeof c === 'number')) {
      const joined = children.join('');
      const t = tr(joined, lang);
      if (t !== joined) return t;
    }
    return React.Children.map(children, (c) => (typeof c === 'string' ? tr(c, lang) : c));
  }
  return children;
}

const RTL_TEXT = { writingDirection: 'rtl' as const, textAlign: 'right' as const };

/** Drop-in replacement for React Native's Text that follows the app language. */
export function Text(props: React.ComponentProps<typeof RNText>) {
  const lang = useLang();
  if (lang !== 'ar') return <RNText {...props} />;
  return (
    <RNText {...props} style={[RTL_TEXT, props.style]}
      accessibilityLabel={props.accessibilityLabel ? tr(props.accessibilityLabel, lang) : undefined}>
      {trNode(props.children, lang)}
    </RNText>
  );
}

/** TextInput with translated placeholder and right-to-left typing in Arabic. */
export function TextInput(props: React.ComponentProps<typeof RNTextInput>) {
  const lang = useLang();
  if (lang !== 'ar') return <RNTextInput {...props} />;
  return (
    <RNTextInput {...props}
      placeholder={props.placeholder ? tr(props.placeholder, lang) : props.placeholder}
      style={[{ writingDirection: 'rtl', textAlign: 'right' }, props.style]} />
  );
}

/** Root style: lays rows out right-to-left in Arabic. */
export function useDirectionStyle() {
  const lang = useLang();
  if (lang !== 'ar') return undefined;
  if (Platform.OS === 'web' && typeof document !== 'undefined') document.documentElement.setAttribute('lang', 'ar');
  return { direction: 'rtl' as const };
}
