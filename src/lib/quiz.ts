// Job: score branches from quiz answers and explain why. Imports constants and types;
// exports scoreBranches, reasonFor, BranchScore.
import type { BranchWeight, QuizQuestion } from '../data/types';
import type { Lang } from '../i18n/translate';
import { ANSWER_VALUES } from './constants';

export type BranchScore = { branchId: string; score: number; topSignals: string[] };
type Translate = (key: string, vars?: Record<string, string>) => string;

export function scoreBranches(
  answers: Record<string, string>,
  questions: QuizQuestion[],
  weights: BranchWeight[],
  branchIds: string[],
): BranchScore[] {
  return branchIds
    .map((branchId) => {
      const bySignal = new Map<string, number>();
      for (const q of questions) {
        const value = ANSWER_VALUES[q.answer_type]?.[answers[q.question_id]];
        if (value === undefined) continue; // unanswered, or the priorities question
        for (const signal of q.signal_ids.split('|')) {
          const weight = weights.find((w) => w.signal_id === signal && w.branch_id === branchId)?.weight ?? 0;
          bySignal.set(signal, (bySignal.get(signal) ?? 0) + value * weight);
        }
      }
      const score = [...bySignal.values()].reduce((sum, v) => sum + v, 0);
      const topSignals = [...bySignal]
        .filter(([, v]) => v > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .map(([signal]) => signal);
      return { branchId, score, topSignals };
    })
    .sort((a, b) => b.score - a.score || a.branchId.localeCompare(b.branchId));
}

// A signal's name is the text of the rating question that asks about it.
export function reasonFor(result: BranchScore, questions: QuizQuestion[], lang: Lang, t: Translate): string {
  const [a, b] = result.topSignals.map((signal) => {
    const question = questions.find((q) => q.answer_type === 'rate' && q.signal_ids === signal);
    return question?.[`question_${lang}`] || question?.question_en || signal;
  });
  if (!a) return t('reason.none');
  return b ? t('reason.two', { a, b }) : t('reason.one', { a });
}