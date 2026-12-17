// Job: which quota and exam apply to an institute. Imports types; exports quotaFor, examFor.
import type { Institute, Quota } from '../data/types';

export type Exam = 'JEE Main' | 'JEE Advanced';

export const examFor = (type: Institute['type']): Exam => (type === 'IIT' ? 'JEE Advanced' : 'JEE Main');

export function quotaFor(institute: Pick<Institute, 'type' | 'state'>, homeState: string) {
  if (institute.type === 'IIT' || institute.type === 'IIIT') {
    return { quota: 'AI' as Quota, decidedByHomeState: false };
  }
  const same = institute.state.trim().toLowerCase() === homeState.trim().toLowerCase();
  return { quota: (same ? 'HS' : 'OS') as Quota, decidedByHomeState: true };
}