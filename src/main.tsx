/*
 * PRODUCT SPEC: Next Manzil ("Your next chapter starts here")
 * Interest-based counselling decision support for JEE aspirants during JoSAA.
 * 1. Interest fit, rank feasibility and institute quality stay separate. No black-box score.
 * 2. No login, phone, OTP, notifications, analytics or tracking. Data stays in the browser.
 * 3. No runtime calls to external servers. Works offline after first load (Stage 8).
 * 4. Every data table shows source, last-updated date and the disclaimer.
 * 5. The student decides. No pressure language.
 * 6. 16px text, 44px tap targets, 4.5:1 contrast, never colour alone, room for longer strings.
 * 7. Show the SAMPLE DATA banner whenever loaded data is SAMPLE. Real data will later use the
 *    same columns, so never depend on sample values or institute names. Schemas are fixed.
 * 8. No emojis. Icons are inline SVGs from components/Icons.tsx.
 * 9. Brand: use logo files as supplied; colours only from index.css; fonts self-hosted.
 * MVP: profile, EN/HI/GU, 20-question quiz, branch mapping, feasibility ranges, cutoff trends,
 * institute sliders, preference list with print-to-PDF, checklist, offline PWA.
 * Not in MVP: NEET, MCC, round tracker, accounts, payments, AI assistant, backend.
 *
 * Job of this file: start React. Imports App, providers, fonts and CSS. Exports nothing.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-600.css';
import '@fontsource/noto-sans-devanagari/devanagari-400.css';
import '@fontsource/noto-sans-devanagari/devanagari-600.css';
import '@fontsource/noto-sans-gujarati/gujarati-400.css';
import '@fontsource/noto-sans-gujarati/gujarati-600.css';
import '@fontsource/source-serif-4/latin-600.css';
import '@fontsource/source-serif-4/latin-700.css';
import './index.css';
import App from './App';
import { I18nProvider } from './i18n/I18nContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <HashRouter>
        <App />
      </HashRouter>
    </I18nProvider>
  </StrictMode>,
);