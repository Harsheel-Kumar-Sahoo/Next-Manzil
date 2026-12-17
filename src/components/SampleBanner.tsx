// Job: warn that data is fictional. Imports the loader, useI18n and WarningIcon;
// exports SampleBanner. It stays visible unless meta.json says there is no sample data.
import { useEffect, useState } from 'react';
import { loadMeta } from '../data/loader';
import { useI18n } from '../i18n/I18nContext';
import { WarningIcon } from './Icons';

export default function SampleBanner() {
  const { t } = useI18n();
  const [show, setShow] = useState(true);

  useEffect(() => {
    loadMeta().then((meta) => setShow(meta.has_sample)).catch(() => setShow(true));
  }, []);

  if (!show) return null;
  return (
    <p role="note" className="flex items-center justify-center gap-2 bg-moderate-bg px-4 py-2 font-semibold text-moderate">
      <WarningIcon />
      {t('banner.sample')}
    </p>
  );
}