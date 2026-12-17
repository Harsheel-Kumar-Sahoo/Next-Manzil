// Job: keep the profile and quiz answers in this browser only. Imports types;
// exports Profile, EMPTY_PROFILE and load/save functions.
import type { Category, Gender } from '../data/types';
import type { Exam } from './quota';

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