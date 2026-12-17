// Job: globe button that opens a language menu. Imports useI18n and icons; exports LanguageSwitch.
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18nContext';
import { LANGS, type Lang } from '../i18n/translate';
import { CheckIcon, GlobeIcon } from './Icons';

const NAMES: Record<Lang, string> = { en: 'English', hi: 'हिन्दी', gu: 'ગુજરાતી' };

export default function LanguageSwitch() {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);

  return (
    <div ref={box} className="relative" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button type="button" aria-label={t('lang.label')} title={t('lang.label')} aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-navy hover:bg-panel">
        <GlobeIcon />
      </button>
      {open && (
        <ul className="absolute right-0 z-30 mt-2 w-44 rounded-card border border-line bg-surface p-1 shadow-lg">
          {LANGS.map((code) => (
            <li key={code}>
              <button type="button" lang={code} aria-pressed={lang === code}
                onClick={() => { setLang(code); setOpen(false); }}
                className="flex min-h-11 w-full items-center justify-between rounded-small px-4 text-navy hover:bg-panel">
                {NAMES[code]}
                {lang === code && <CheckIcon />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}