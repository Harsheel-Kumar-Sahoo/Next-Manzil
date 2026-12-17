// Job: tests for translate. Imports translate and isLang; exports nothing.
import { describe, expect, it } from 'vitest';
import { isLang, translate } from './translate';

describe('translate', () => {
  it('returns the chosen language', () => {
    expect(translate('nav.home', 'hi')).toBe('होम');
  });
  it('fills placeholders from the CSV strings', () => {
    expect(translate('quiz_progress', 'en', { current: 2, total: 20 })).toBe('Question 2 of 20');
  });
  it('shows the key when a string is missing', () => {
    expect(translate('missing.key', 'gu')).toBe('missing.key');
  });
  it('rejects unknown language codes', () => {
    expect(isLang('fr')).toBe(false);
  });
});