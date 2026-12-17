// Job: measure how well closing ranks can be predicted a year ahead. Imports types;
// exports backtest, lastValue. Error is averaged over all year-to-year pairs.
import type { Cutoff } from '../data/types';

export type Predictor = (history: number[]) => number;
export const lastValue: Predictor = (history) => history[history.length - 1];

export function backtest(cutoffs: Cutoff[], predict: Predictor = lastValue) {
  const series = new Map<string, Cutoff[]>();
  for (const c of cutoffs) {
    const key = [c.institute_id, c.branch_id, c.quota, c.category, c.gender].join('|');
    series.set(key, [...(series.get(key) ?? []), c]);
  }
  const errors: number[] = [];
  for (const rows of series.values()) {
    rows.sort((a, b) => a.year - b.year);
    for (let i = 1; i < rows.length; i++) {
      if (rows[i].year !== rows[i - 1].year + 1) continue;
      const guess = predict(rows.slice(0, i).map((r) => r.closing_rank));
      errors.push((Math.abs(guess - rows[i].closing_rank) / rows[i].closing_rank) * 100);
    }
  }
  const mape = errors.length ? errors.reduce((a, b) => a + b, 0) / errors.length : null;
  return { mape, pairs: errors.length };
}