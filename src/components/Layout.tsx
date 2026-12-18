// Job: page frame with a sliding left menu, top bar and footer (disclaimer and official
// portal link). Imports logos, icons, banner, language button and PAGES; exports Layout.
import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import logo from '../assets/logo/logo-horizontal.svg';
import symbol from '../assets/logo/logo-symbol.svg';
import { HAS_SAMPLE_DATA, PAGES } from '../config';
import { useI18n } from '../i18n/I18nContext';
import { PORTAL_URL } from '../lib/links';
import * as I from './Icons';
import LanguageSwitch from './LanguageSwitch';
import SampleBanner from './SampleBanner';

const ICONS: Record<string, () => JSX.Element> = {
  '/': I.HomeIcon, '/profile': I.UserIcon, '/quiz': I.QuizIcon, '/results': I.TrendingUpIcon,
  '/compare': I.CompareIcon, '/list': I.ListIcon, '/checklist': I.CheckIcon, '/privacy': I.ShieldIcon,
};
const WIDE = '(min-width: 1024px)';
const iconButton = 'flex h-11 w-11 items-center justify-center rounded-full text-navy hover:bg-panel';

export default function Layout() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches);
  const [open, setOpen] = useState(wide);
  const content = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const titleKey = PAGES.find((p) => p.path === pathname)?.titleKey ?? 'notfound.title';

  useEffect(() => {
    const query = window.matchMedia(WIDE);
    const change = () => { setWide(query.matches); setOpen(query.matches); };
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);

  // On small screens, close the menu after moving to another page.
  useEffect(() => {
    if (!window.matchMedia(WIDE).matches) setOpen(false);
  }, [pathname]);

  // While the menu covers the page, block the page behind it and allow Escape.
  useEffect(() => {
    const covering = open && !wide;
    if (content.current) content.current.inert = covering;
    if (!covering) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [open, wide]);

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => menuButton.current?.focus());
  };

  return (
    <div className="min-h-screen">
      {open && !wide && <div aria-hidden="true" onClick={close} className="fixed inset-0 z-30 bg-navy/50 print:hidden" />}
      <aside id="side-menu"
        className={`fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto border-r border-line bg-surface p-4 transition-all duration-300 motion-reduce:transition-none print:hidden ${open ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}>
        <div className="flex items-center justify-between gap-2">
          <img src={logo} alt="Next Manzil" className="h-auto w-36" />
          <button type="button" onClick={close} aria-label={t('nav.close')} className={iconButton}>
            <I.CloseIcon />
          </button>
        </div>
        <nav className="mt-6 space-y-1">
          {PAGES.map((page) => {
            const PageIcon = ICONS[page.path];
            return (
              <NavLink key={page.path} to={page.path} end
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-4 rounded-small px-4 py-2 ${isActive ? 'bg-navy font-semibold text-surface' : 'text-navy hover:bg-panel'}`}>
                <PageIcon />
                {t(page.titleKey)}
              </NavLink>
            );
          })}
        </nav>
        <p className="mt-6 flex gap-2 rounded-card bg-panel p-4 text-sm text-muted">
          <I.LockIcon />
          {t('footer.device')}
        </p>
      </aside>

      <div ref={content} className={`flex min-h-screen flex-col transition-all duration-300 motion-reduce:transition-none print:pl-0 ${open ? 'lg:pl-64' : ''}`}>
        {HAS_SAMPLE_DATA && <SampleBanner />}
        <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-line bg-cream p-2 print:hidden">
          <button ref={menuButton} type="button" onClick={() => setOpen(!open)} aria-label={t(open ? 'nav.close' : 'nav.open')}
            aria-expanded={open} aria-controls="side-menu" className={iconButton}>
            <I.MenuIcon />
          </button>
          <img src={symbol} alt="" className="h-8 w-auto" />
          <h1 className="flex-1 text-xl">{t(titleKey)}</h1>
          <LanguageSwitch />
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 p-4">
          <Outlet />
        </main>
        <footer className="border-t border-line p-4 text-center text-sm text-muted">
          <p>{t('footer.disclaimer')}</p>
          <a href={PORTAL_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline">
            {t('trust.portal')}<span className="hidden print:inline">&nbsp;(josaa.nic.in)</span>
          </a>
        </footer>
      </div>
    </div>
  );
}