// Job: show a notice while the device has no network. Imports useI18n; exports OfflineNotice.
import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/I18nContext';

export default function OfflineNotice() {
  const { t } = useI18n();
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  if (online) return null;
  return (
    <p role="status" className="flex items-center justify-center gap-2 bg-panel-deep px-4 py-2 text-ink print:hidden">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 8.8a15 15 0 0 1 4-2.5M22 8.8a15 15 0 0 0-10-3.6M5 12.5a10 10 0 0 1 3-1.8M19 12.5a10 10 0 0 0-3-2M8.5 16a5 5 0 0 1 7 0M12 20h.01M2 2l20 20" />
      </svg>
      {t('offline_notice')}
    </p>
  );
}