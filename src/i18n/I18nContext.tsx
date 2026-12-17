// Job: hold the chosen language. Imports translate; exports I18nProvider and useI18n.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { STORAGE_KEYS } from '../config';
import { isLang, translate, type Lang } from './translate';

type I18n = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18n | null>(null);

function savedLang(): Lang {
  try {
    const value = localStorage.getItem(STORAGE_KEYS.language);
    return isLang(value) ? value : 'en';
  } catch {
    return 'en';
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(savedLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEYS.language, lang);
    } catch {
      // Storage can be blocked; the app still works for this visit.
    }
  }, [lang]);

  const t: I18n['t'] = (key, vars) => translate(key, lang, vars);
  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n needs I18nProvider');
  return context;
}