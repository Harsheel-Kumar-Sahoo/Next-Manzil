// Job: pure translation helper. Imports the string files; exports Lang, LANGS, isLang, translate.
import reasonStrings from './reasons.json';
import resultStrings from './results.json';
import screenStrings from './screens.json';
import appStrings from './strings.json';
import csvStrings from './ui.generated.json';

export const LANGS = ['en', 'hi', 'gu'] as const;
export type Lang = (typeof LANGS)[number];

const dictionary: Record<string, Partial<Record<Lang, string>>> = {
  ...appStrings, ...reasonStrings, ...screenStrings, ...resultStrings, ...csvStrings,
};

// App key -> key in ui_strings.csv, so the CSV wording wins.
const ALIASES: Record<string, string> = {
  'app.tagline': 'tagline',
  'lang.label': 'language_label',
  'banner.sample': 'sample_banner',
  'footer.disclaimer': 'disclaimer',
  'footer.device': 'privacy_line',
};

export function isLang(value: unknown): value is Lang {
  return LANGS.includes(value as Lang);
}

// Falls back to English, then to the key, so a gap is easy to spot.
export function translate(key: string, lang: Lang, vars: Record<string, string | number> = {}): string {
  const entry = dictionary[ALIASES[key] ?? key];
  const text = entry?.[lang] || entry?.en || key;
  return text.replace(/\{(\w+)\}/g, (match, name) => String(vars[name] ?? match));
}