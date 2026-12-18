// Job: pure translation helper. Loads every JSON file in this folder; exports Lang, LANGS,
// isLang, translate. To add strings, add a new .json file here.
export const LANGS = ['en', 'hi', 'gu'] as const;
export type Lang = (typeof LANGS)[number];
type Dictionary = Record<string, Partial<Record<Lang, string>>>;

const files = import.meta.glob('./*.json', { eager: true, import: 'default' }) as Record<string, Dictionary>;
const CSV_FILE = './ui.generated.json';

// The CSV file goes last so its wording wins over the app's own strings.
const dictionary: Dictionary = Object.assign(
  {},
  ...Object.entries(files).filter(([path]) => path !== CSV_FILE).map(([, strings]) => strings),
  files[CSV_FILE],
);

// App key -> key in ui_strings.csv.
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