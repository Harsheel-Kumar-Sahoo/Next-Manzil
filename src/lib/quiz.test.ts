// Job: tests for quiz scoring and reasons. Imports quiz and translate.
import { describe, expect, it } from 'vitest';
import type { BranchWeight, QuizQuestion } from '../data/types';
import { translate } from '../i18n/translate';
import { reasonFor, scoreBranches } from './quiz';

const q = (question_id: string, answer_type: 'rate' | 'yes_no', signal_ids: string, text: string) =>
  ({ question_id, answer_type, signal_ids, question_en: text }) as QuizQuestion;
const w = (signal_id: string, branch_id: string, weight: number) => ({ signal_id, branch_id, weight }) as BranchWeight;

const questions = [
  q('a', 'rate', 'topic_programming', 'Programming'),
  q('b', 'rate', 'topic_math', 'Mathematics'),
  q('c', 'yes_no', 'ws_coding|topic_programming', 'Built an app?'),
];
const weights = [w('topic_programming', 'CSE', 3), w('topic_math', 'CSE', 2), w('topic_math', 'ME', 1), w('ws_coding', 'CSE', 3)];

describe('quiz', () => {
  const [first, second] = scoreBranches({ a: 'love', b: 'like', c: 'yes' }, questions, weights, ['ME', 'CSE']);

  it('adds answer value times weight and sorts', () => {
    expect([first.branchId, first.score, second.score]).toEqual(['CSE', 25, 2]);
  });
  it('explains with the strongest signal', () => {
    expect(reasonFor(second, questions, 'en', (k, v) => translate(k, 'en', v))).toContain('Mathematics');
  });
  it('gives no reason when nothing is answered', () => {
    const [none] = scoreBranches({}, questions, weights, ['CSE']);
    expect(none.topSignals).toEqual([]);
  });
});