// Job: keep the profile, quiz answers, slider weights and preference list in this browser
// only. Imports types; exports Profile, EMPTY_PROFILE and load/save functions.
import type { Category, Gender } from '../data/types';
import type { Exam } from './quota';
import type { Weights } from './weighting';

export type Profile = {
  exam: Exam; rank: number | null; noRank: boolean; category: Category; gender: Gender; homeState: string;
};
export const EMPTY_PROFILE: Profile = {
  exam: 'JEE Main', rank: null, noRank: false, category: 'OPEN', gender: 'GENDER_NEUTRAL', homeState: '',
};

function read<T>(key: string, fallback: T): T {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null');
    return value && typeof value === 'object' ? { ...fallback, ...value } : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be blocked; the app still works for this visit.
  }
}

export const loadProfile = () => read('nm.profile', EMPTY_PROFILE);
export const saveProfile = (profile: Profile) => write('nm.profile', profile);
export const loadAnswers = () => read<Record<string, string>>('nm.answers', {});
export const saveAnswers = (answers: Record<string, string>) => write('nm.answers', answers);

export function loadWeights(): Weights | null {
  const saved = read<Partial<Weights>>('nm.weights', {});
  return typeof saved.nirf === 'number' ? (saved as Weights) : null;
}
export const saveWeights = (weights: Weights) => write('nm.weights', weights);

export function loadList(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem('nm.list') ?? '[]');
    return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}
export const saveList = (list: string[]) => write('nm.list', list);