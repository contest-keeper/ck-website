// The page's languages: one catalogue per language in src/i18n, English first and the default. To add one, copy
// en.json, translate it and add it here.
import en from './i18n/en.json';
import ro from './i18n/ro.json';

export const LANGUAGES = [
  { code: 'en', texts: en },
  { code: 'ro', texts: ro },
];

const KEY = 'ck-lang';

// Only a language the page has: the stored value is whatever the browser kept.
function saved() {
  try {
    const code = localStorage.getItem(KEY);
    return LANGUAGES.some((l) => l.code === code) ? code : 'en';
  } catch {
    return 'en';
  }
}

// The build renders the page in Node, always in English; the browser starts in the saved language.
export const lang = $state({ code: typeof window === 'undefined' ? 'en' : saved() });

// The text of `key` with its {name} placeholders filled in one pass, so a value is never read as a placeholder.
export function t(key, vars = {}) {
  const texts = LANGUAGES.find((l) => l.code === lang.code)?.texts ?? en;
  const text = texts[key] ?? en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (whole, name) => (name in vars ? String(vars[name]) : whole));
}

export function setLanguage(code) {
  if (!LANGUAGES.some((l) => l.code === code)) return;
  lang.code = code;
  document.documentElement.lang = code;
  try {
    localStorage.setItem(KEY, code);
  } catch {
    /* private mode: the choice still applies until the page closes */
  }
}
