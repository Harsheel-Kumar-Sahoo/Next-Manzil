// Job: order institutes by the student's slider weights. Imports constants and types;
// exports rankInstitutes, weightsFromPriorities, Weights.
import type { Institute } from '../data/types';
import { DEFAULT_WEIGHT, PRIORITY_WEIGHTS } from './constants';

export type Weights = { nirf: number; package: number; placement: number; fees: number; location: number };

// value 0 to 1 within the candidates; missing data (null or absent) scores 0.
function normalise(values: (number | null | undefined)[], lowerIsBetter: boolean): number[] {
  const known = values.filter((v): v is number => typeof v === 'number');
  const min = Math.min(...known);
  const max = Math.max(...known);
  return values.map((v) => {
    if (typeof v !== 'number') return 0;
    if (max === min) return 1;
    return lowerIsBetter ? (max - v) / (max - min) : (v - min) / (max - min);
  });
}

export function rankInstitutes(institutes: Institute[], weights: Weights, homeState: string) {
  const parts: Record<keyof Weights, number[]> = {
    nirf: normalise(institutes.map((i) => i.nirf_engg_rank_sample), true),
    package: normalise(institutes.map((i) => i.median_package_lpa_sample), false),
    placement: normalise(institutes.map((i) => i.placement_pct_sample), false),
    fees: normalise(institutes.map((i) => i.tuition_lakh_per_year_sample), true),
    location: institutes.map((i) => (i.state === homeState ? 1 : 0)),
  };
  const keys = Object.keys(parts) as (keyof Weights)[];
  const total = keys.reduce((sum, k) => sum + weights[k], 0);
  return institutes
    .map((institute, n) => ({
      institute,
      score: total ? keys.reduce((sum, k) => sum + weights[k] * parts[k][n], 0) / total : 0,
    }))
    .sort((a, b) => b.score - a.score || a.institute.institute_id.localeCompare(b.institute.institute_id));
}

// Q20 answer (most important first) sets the starting sliders.
export function weightsFromPriorities(order: string[]): Weights {
  const pick = (key: string) => {
    const i = order.indexOf(key);
    return i < 0 ? DEFAULT_WEIGHT : (PRIORITY_WEIGHTS[i] ?? 0);
  };
  return {
    nirf: pick('higher_studies'), package: pick('placements'), placement: pick('placements'),
    fees: pick('fees'), location: pick('location'),
  };
}