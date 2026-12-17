// Job: shared constants. Exports PAGES, STORAGE_KEYS and HAS_SAMPLE_DATA.
export const PAGES = [
  { path: '/', titleKey: 'nav.home' },
  { path: '/profile', titleKey: 'nav.profile' },
  { path: '/quiz', titleKey: 'nav.quiz' },
  { path: '/results', titleKey: 'nav.results' },
  { path: '/compare', titleKey: 'nav.compare' },
  { path: '/list', titleKey: 'nav.list' },
  { path: '/checklist', titleKey: 'nav.checklist' },
  { path: '/privacy', titleKey: 'nav.privacy' },
];

export const STORAGE_KEYS = { language: 'nm.language' };

// Stage 2 replaces this with the data_status summary from meta.json.
export const HAS_SAMPLE_DATA = true;