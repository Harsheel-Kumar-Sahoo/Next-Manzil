// Job: tests for buildOptions. Imports results and storage defaults.
import { describe, expect, it } from 'vitest';
import type { Institute, Program } from '../data/types';
import { buildOptions } from './results';
import { EMPTY_PROFILE } from './storage';

const institutes = [{ institute_id: 'X', type: 'IIT', state: 'Delhi' } as Institute];
const programs = [{ institute_id: 'X', branch_id: 'CSE', introduced_year: 2026 } as Program];

describe('buildOptions', () => {
  it('keeps only institutes for the chosen exam', () => {
    expect(buildOptions(programs, institutes, [], EMPTY_PROFILE)).toEqual([]);
  });
  it('gives no tag and flags limited data without cutoffs or rank', () => {
    const [option] = buildOptions(programs, institutes, [], { ...EMPTY_PROFILE, exam: 'JEE Advanced' });
    expect([option.tag, option.limited, option.range]).toEqual([null, true, null]);
  });
});