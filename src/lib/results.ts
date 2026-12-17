// Job: list one branch's options with range and tag. Imports quota and feasibility rules;
// exports buildOptions, Option.
import type { Cutoff, Institute, Program } from '../data/types';
import { assess, closingRange } from './feasibility';
import { examFor, quotaFor } from './quota';
import type { Profile } from './storage';

export function buildOptions(programs: Program[], institutes: Institute[], cutoffs: Cutoff[], profile: Profile) {
  const rank = profile.noRank ? null : profile.rank;
  return programs.flatMap((program) => {
    const institute = institutes.find((i) => i.institute_id === program.institute_id);
    if (!institute || examFor(institute.type) !== profile.exam) return [];
    const { quota } = quotaFor(institute, profile.homeState);
    const seat = {
      institute_id: program.institute_id, branch_id: program.branch_id,
      quota, category: profile.category, gender: profile.gender,
    };
    const range = closingRange(cutoffs, seat);
    const rows = cutoffs
      .filter((c) => c.institute_id === seat.institute_id && c.branch_id === seat.branch_id &&
        c.quota === quota && c.category === seat.category && c.gender === seat.gender)
      .sort((a, b) => a.year - b.year);
    return [{ program, institute, quota, range, rows, ...assess(rank, range) }];
  }).sort((a, b) => (a.range?.lo ?? Infinity) - (b.range?.lo ?? Infinity));
}

export type Option = ReturnType<typeof buildOptions>[number];