// Job: plain-language privacy page with a delete-my-data button. Imports useI18n;
// exports PrivacyPage.
import { useState } from 'react';
import { LockIcon } from '../components/Icons';
import { useI18n } from '../i18n/I18nContext';

const button = 'min-h-11 rounded-full border border-navy px-6';

function clearMyData() {
  try {
    Object.keys(localStorage).filter((key) => key.startsWith('nm.')).forEach((key) => localStorage.removeItem(key));
  } catch {
    // Storage blocked: there is nothing saved to delete.
  }
}

export default function PrivacyPage() {
  const { t } = useI18n();
  const [step, setStep] = useState<'idle' | 'ask' | 'done'>('idle');

  return (
    <div className="space-y-4">
      <p className="flex gap-2 rounded-card bg-panel p-4">
        <LockIcon />
        {t('privacy.intro')}
      </p>
      <section className="rounded-card border border-line bg-surface p-5">
        <h2 className="text-xl">{t('privacy.stored_title')}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {['s1', 's2', 's3', 's4'].map((k) => <li key={k}>{t(`privacy.${k}`)}</li>)}
        </ul>
      </section>
      <section className="rounded-card border border-line bg-surface p-5">
        <h2 className="text-xl">{t('privacy.never_title')}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {['n1', 'n2', 'n3', 'n4'].map((k) => <li key={k}>{t(`privacy.${k}`)}</li>)}
        </ul>
      </section>

      <section className="rounded-card border border-line bg-surface p-5" aria-live="polite">
        {step === 'idle' && (
          <button type="button" className={`${button} text-navy`} onClick={() => setStep('ask')}>{t('privacy.clear')}</button>
        )}
        {step === 'ask' && (
          <>
            <p>{t('privacy.clear_ask')}</p>
            <div className="mt-2 flex gap-2">
              <button type="button" className={`${button} bg-navy font-semibold text-surface`}
                onClick={() => { clearMyData(); setStep('done'); }}>{t('privacy.clear_yes')}</button>
              <button type="button" className={`${button} text-navy`} onClick={() => setStep('idle')}>{t('privacy.cancel')}</button>
            </div>
          </>
        )}
        {step === 'done' && <p>{t('privacy.cleared')}</p>}
      </section>
    </div>
  );
}