// Job: tests for quota and feasibility rules. Imports quota and feasibility.
import { describe, expect, it } from 'vitest';
import type { Cutoff } from '../data/types';
import { assess, closingRange, filterByTag } from './feasibility';
import { quotaFor } from './quota';

const seat = { institute_id: 'X', branch_id: 'CSE', quota: 'AI', category: 'OPEN', gender: 'GENDER_NEUTRAL' } as const;
const row = (year: number, closing_rank: number): Cutoff =>
  ({ ...seat, year, closing_rank, opening_rank: 1, final_round: 6, data_status: 'SAMPLE' });
const range = closingRange([row(2024, 1000), row(2025, 1200), row(2026, 1100)], seat);

describe('feasibility', () => {
  it('tags around each threshold', () => {
    expect([900, 901, 1260, 1261, 1679].map((r) => assess(r, range).tag))
      .toEqual(['safe', 'moderate', 'moderate', 'ambitious', 'ambitious']);
  });
  it('gives no tag without a rank', () => {
    expect(assess(null, range).tag).toBeNull();
  });
  it('marks a rank worse than every cutoff as unlikely', () => {
    expect(assess(999999, range).tag).toBe('unlikely');
  });
  it('flags a program that started in 2026 as limited data', () => {
    expect(assess(500, closingRange([row(2026, 1000)], seat)).limited).toBe(true);
  });
  it('handles empty filter results and hides unlikely', () => {
    const items = [{ tag: 'unlikely' as const }];
    expect(filterByTag(items, 'all')).toEqual([]);
    expect(filterByTag(items, 'safe', true)).toEqual([]);
  });
  it('uses home state only for NIT and GFTI', () => {
    expect(quotaFor({ type: 'NIT', state: 'Gujarat' }, 'gujarat').quota).toBe('HS');
    expect(quotaFor({ type: 'GFTI', state: 'Gujarat' }, 'Delhi').quota).toBe('OS');
    expect(quotaFor({ type: 'IIT', state: 'Gujarat' }, 'Gujarat').quota).toBe('AI');
  });
});