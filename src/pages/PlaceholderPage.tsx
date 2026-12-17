// Job: home screen, plus a stand-in for pages built later. Imports icons and useI18n;
// exports PlaceholderPage.
import { Link } from 'react-router-dom';
import { CompareIcon, QuizIcon, TrendingUpIcon } from '../components/Icons';
import { useI18n } from '../i18n/I18nContext';

const LAYERS = [
  { key: 'fit', Icon: QuizIcon },
  { key: 'rank', Icon: TrendingUpIcon },
  { key: 'quality', Icon: CompareIcon },
];

export default function PlaceholderPage({ titleKey }: { titleKey: string }) {
  const { t } = useI18n();
  const card = 'rounded-card border border-line bg-surface p-5 shadow-sm';

  if (titleKey !== 'nav.home') {
    return <p className={card}>{t('page.placeholder')}</p>;
  }

  return (
    <div className="space-y-4">
      <section className="rounded-card bg-navy p-6 text-surface sm:p-8">
        <h2 className="text-3xl text-surface">{t('app.tagline')}</h2>
        <p className="mt-2">{t('home.lead')}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link to="/quiz" className="flex min-h-11 items-center rounded-full bg-surface px-6 py-2 font-semibold text-navy">
            {t('home.start')}
          </Link>
          <Link to="/profile" className="flex min-h-11 items-center rounded-full border border-surface px-6 py-2 text-surface">
            {t('home.profile')}
          </Link>
        </div>
      </section>
      <div className="grid gap-4 sm:grid-cols-3">
        {LAYERS.map(({ key, Icon }) => (
          <section key={key} className={card}>
            <span className="inline-flex rounded-full bg-panel p-2 text-navy"><Icon /></span>
            <h3 className="mt-4 text-xl">{t(`home.${key}.title`)}</h3>
            <p className="mt-2 text-muted">{t(`home.${key}.detail`)}</p>
          </section>
        ))}
      </div>
    </div>
  );
}