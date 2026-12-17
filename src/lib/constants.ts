// Job: every tunable number in one place. Imports nothing; exports constants.
// Thresholds are placeholders until we backtest.
export const ANSWER_VALUES: Record<string, Record<string, number>> = {
  rate: { love: 3, like: 2, neutral: 0, dislike: -1 },
  yes_no: { yes: 2, no: 0 },
};
export const SAFE_FACTOR = 0.9; // times lowest closing rank
export const MODERATE_FACTOR = 1.05; // times highest closing rank
export const AMBITIOUS_FACTOR = 1.4; // times highest closing rank
export const MIN_YEARS = 2;
export const DEFAULT_WEIGHT = 5; // sliders run from 0 to 10
export const PRIORITY_WEIGHTS = [10, 8, 6, 4, 2, 0]; // first choice to sixth