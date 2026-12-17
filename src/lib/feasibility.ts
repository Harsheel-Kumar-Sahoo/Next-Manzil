// Job: closing-rank ranges, tags and tag filtering. Imports constants and types;
// exports closingRange, assess, filterByTag, Tag.
import type { Cutoff } from '../data/types';
import { AMBITIOUS_FACTOR, MIN_YEARS, MODERATE_FACTOR, SAFE_FACTOR } from './constants';

export type Tag = 'safe' | 'moderate' | 'ambitious' | 'unlikely';
type Seat = Pick<Cutoff, 'institute_id' | 'branch_id' | 'quota' | 'category' | 'gender'>;

export function closingRange(cutoffs: Cutoff[], seat: Seat) {
  const rows = cutoffs.filter((c) =>
    c.institute_id === seat.institute_id && c.branch_id === seat.branch_id &&
    c.quota === seat.quota && c.category === seat.category && c.gender === seat.gender);
  if (rows.length === 0) return null;
  const ranks = rows.map((c) => c.closing_rank);
  return { lo: Math.min(...ranks), hi: Math.max(...ranks), years: new Set(rows.map((c) => c.year)).size };
}

// rank must be the rank for this category (category rank unless OPEN).
export function assess(rank: number | null, range: ReturnType<typeof closingRange>) {
  const limited = !range || range.years < MIN_YEARS;
  let tag: Tag | null = null;
  if (rank !== null && range) {
    if (rank <= SAFE_FACTOR * range.lo) tag = 'safe';
    else if (rank <= MODERATE_FACTOR * range.hi) tag = 'moderate';
    else if (rank <= AMBITIOUS_FACTOR * range.hi) tag = 'ambitious';
    else tag = 'unlikely';
  }
  return { tag, limited };
}

export function filterByTag<T extends { tag: Tag | null }>(items: T[], filter: Tag | 'all', showUnlikely = false): T[] {
  return items.filter((item) =>
    (showUnlikely || item.tag !== 'unlikely') && (filter === 'all' || item.tag === filter));
}