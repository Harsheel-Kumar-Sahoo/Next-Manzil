// Job: the EN | हिं | ગુ control. Imports useI18n; exports LanguageSwitch.
import { useI18n } from '../i18n/I18nContext';
import { LANGS, type Lang } from '../i18n/translate';

const LABELS: Record<Lang, string> = { en: 'EN', hi: 'हिं', gu: 'ગુ' };

export default function LanguageSwitch() {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t('lang.label')} className="flex divide-x divide-line rounded-full border border-line bg-surface">
      {LANGS.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
          className={`min-h-11 min-w-11 px-2 first:rounded-l-full last:rounded-r-full ${lang === code ? 'bg-navy font-semibold text-surface underline' : 'text-navy'}`}
        >
          {LABELS[code]}
        </button>
      ))}
    </div>
  );
}