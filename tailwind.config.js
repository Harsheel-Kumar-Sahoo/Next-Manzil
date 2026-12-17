// Job: map Tailwind names to the tokens in src/index.css. Exports the Tailwind config.
// Spacing 4, 8, 16, 20, 24, 32px = Tailwind's 1, 2, 4, 5, 6, 8.
const indic = ['"Noto Sans Devanagari"', '"Noto Sans Gujarati"'];
const token = (name) => `var(--${name})`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: token('navy'),
        gold: { DEFAULT: token('gold'), light: token('gold-light') }, // light: navy backgrounds only
        cream: token('cream'),
        surface: token('surface'),
        panel: { DEFAULT: token('panel'), deep: token('panel-deep') },
        line: token('line'),
        ink: token('ink'),
        muted: token('muted'),
        safe: { DEFAULT: token('safe'), bg: token('safe-bg') },
        moderate: { DEFAULT: token('moderate'), bg: token('moderate-bg') },
        ambitious: { DEFAULT: token('ambitious'), bg: token('ambitious-bg') },
      },
      borderRadius: { card: '12px', small: '8px' },
      fontFamily: {
        sans: ['"Noto Sans"', ...indic, 'sans-serif'],
        serif: ['"Source Serif 4"', ...indic, 'serif'],
      },
    },
  },
  plugins: [],
};