// Job: tests for translate. Imports translate and isLang; exports nothing.
import { describe, expect, it } from 'vitest';
import { isLang, translate } from './translate';

describe('translate', () => {
  it('returns the chosen language', () => {
    expect(translate('nav.home', 'hi')).toBe('होम');
  });
  it('shows the key when a string is missing', () => {
    expect(translate('missing.key', 'gu')).toBe('missing.key');
  });
  it('rejects unknown language codes', () => {
    expect(isLang('fr')).toBe(false);
  });
});