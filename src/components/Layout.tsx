// Job: shared page frame with top bar, navigation and footer. Imports logo symbol, icons,
// banner, language switch and PAGES; exports Layout.
import { useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import symbol from '../assets/logo/logo-symbol.svg';
import { HAS_SAMPLE_DATA, PAGES } from '../config';
import { useI18n } from '../i18n/I18nContext';
import { LockIcon } from './Icons';
import LanguageSwitch from './LanguageSwitch';
import SampleBanner from './SampleBanner';

export default function Layout() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const titleKey = PAGES.find((page) => page.path === pathname)?.titleKey ?? 'notfound.title';

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col">
      {/* A button, not a #link, because HashRouter uses the hash for routes. */}
      <button type="button" onClick={() => main.current?.focus()} className="sr-only focus:not-sr-only focus:p-4">
        {t('common.skip')}
      </button>
      {HAS_SAMPLE_DATA && <SampleBanner />}
      <header className="flex flex-wrap items-center justify-between gap-4 p-4 print:hidden">
        <div className="flex items-center gap-2">
          <Link to="/" aria-label={t('nav.home')} className="flex min-h-11 min-w-11 items-center justify-center">
            <img src={symbol} alt="" className="h-8 w-auto" />
          </Link>
          <h1 className="text-2xl">{t(titleKey)}</h1>
        </div>
        <LanguageSwitch />
      </header>
      <nav className="flex flex-wrap gap-2 px-4 print:hidden">
        {PAGES.map((page) => (
          <NavLink
            key={page.path}
            to={page.path}
            end
            className={({ isActive }) =>
              `flex min-h-11 items-center rounded-full border border-line px-4 text-navy hover:bg-panel ${isActive ? 'bg-panel font-semibold underline' : 'bg-surface'}`
            }
          >
            {t(page.titleKey)}
          </NavLink>
        ))}
      </nav>
      <main ref={main} tabIndex={-1} className="flex-1 p-4">
        <Outlet />
      </main>
      <footer className="border-t border-line p-4 text-muted">
        <p>{t('footer.disclaimer')}</p>
        <p className="mt-2 flex items-center gap-2">
          <LockIcon />
          {t('footer.device')}
        </p>
      </footer>
    </div>
  );
}