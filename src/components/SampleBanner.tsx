// Job: warn that data is fictional. Imports useI18n and WarningIcon; exports SampleBanner.
import { useI18n } from '../i18n/I18nContext';
import { WarningIcon } from './Icons';

export default function SampleBanner() {
  const { t } = useI18n();
  return (
    <p role="note" className="flex items-center justify-center gap-2 bg-moderate-bg px-4 py-2 font-semibold text-moderate">
      <WarningIcon />
      {t('banner.sample')}
    </p>
  );
}