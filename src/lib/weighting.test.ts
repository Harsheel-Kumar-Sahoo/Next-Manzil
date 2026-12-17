// Job: tests for institute weighting and the backtest. Imports weighting and backtest.
import { describe, expect, it } from 'vitest';
import type { Cutoff, Institute } from '../data/types';
import { backtest } from './backtest';
import { rankInstitutes, weightsFromPriorities } from './weighting';

const inst = (institute_id: string, nirf: number, pkg: number) =>
  ({ institute_id, nirf_engg_rank_sample: nirf, median_package_lpa_sample: pkg, state: 'Delhi' }) as Institute;
const list = [inst('A', 1, 10), inst('B', 10, 20)];
const zero = { nirf: 0, package: 0, placement: 0, fees: 0, location: 0 };
const order = (weights: typeof zero) => rankInstitutes(list, weights, '').map((r) => r.institute.institute_id);

describe('weighting and backtest', () => {
  it('re-orders when weights change', () => {
    expect(order({ ...zero, nirf: 5 })).toEqual(['A', 'B']);
    expect(order({ ...zero, package: 5 })).toEqual(['B', 'A']);
  });
  it('copes with all sliders at zero', () => {
    expect(order(zero)).toEqual(['A', 'B']);
  });
  it('starts sliders from the priority order', () => {
    expect(weightsFromPriorities(['fees', 'placements'])).toMatchObject({ fees: 10, package: 8, nirf: 5 });
  });
  it('reports the error of the last-value baseline', () => {
    const rows = [1000, 1100, 1000].map((closing_rank, i) => ({ year: 2024 + i, closing_rank }) as Cutoff);
    expect(backtest(rows).mape).toBeCloseTo(9.545, 2);
  });
  it('returns null when there is nothing to compare', () => {
    expect(backtest([]).mape).toBeNull();
  });
});