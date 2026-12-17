// Job: stand-in for pages built later; the home page also shows the welcome logo.
// Imports the horizontal logo and useI18n; exports PlaceholderPage.
import logo from '../assets/logo/logo-horizontal.svg';
import { useI18n } from '../i18n/I18nContext';

export default function PlaceholderPage({ titleKey }: { titleKey: string }) {
  const { t } = useI18n();
  return (
    <section className="rounded-card border border-line bg-surface p-5">
      {titleKey === 'nav.home' && (
        <>
          <img src={logo} alt="Next Manzil" className="mx-auto my-4 h-auto w-[180px]" />
          <p className="mb-4 text-center text-gold">{t('app.tagline')}</p>
        </>
      )}
      <p>{t('page.placeholder')}</p>
    </section>
  );
}