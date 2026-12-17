// Job: one quiz question at a time, saved in the browser. Imports loader, storage and
// useI18n; exports QuizPage.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadTable } from '../data/loader';
import type { QuizQuestion } from '../data/types';
import { useI18n } from '../i18n/I18nContext';
import { loadAnswers, saveAnswers } from '../lib/storage';

const button = 'min-h-11 rounded-small border px-4 py-2';
const plain = `${button} border-line bg-surface text-navy hover:bg-panel disabled:opacity-40`;
const filled = `${button} border-navy bg-navy font-semibold text-surface`;

export default function QuizPage() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(loadAnswers);

  useEffect(() => {
    loadTable('quiz_questions').then((rows) => {
      setQuestions(rows);
      const saved = loadAnswers();
      setIndex(Math.max(0, rows.findIndex((q) => !saved[q.question_id])));
    }).catch(() => setFailed(true));
  }, []);

  if (failed) return <p role="alert">{t('quiz.error')}</p>;
  const question = questions[index];
  if (!question) return null;

  const id = question.question_id;
  const options = question.options.split('|');
  const isRank = question.answer_type === 'rank';
  const order = isRank ? (answers[id]?.split('|') ?? options) : [];
  const last = index === questions.length - 1;

  const answer = (value: string) => {
    const next = { ...answers, [id]: value };
    setAnswers(next);
    saveAnswers(next);
  };
  const move = (from: number, step: number) => {
    const next = [...order];
    [next[from], next[from + step]] = [next[from + step], next[from]];
    answer(next.join('|'));
  };
  const forward = () => {
    if (isRank) answer(order.join('|'));
    if (last) navigate('/results');
    else setIndex(index + 1);
  };
  const progress = t('quiz_progress', { current: index + 1, total: questions.length });

  return (
    <div className="space-y-4 rounded-card border border-line bg-surface p-5">
      <p>{progress}</p>
      <progress className="h-2 w-full accent-navy" value={index + 1} max={questions.length} aria-label={progress} />
      <h2 className="text-xl" aria-live="polite">{question[`question_${lang}`] || question.question_en}</h2>

      {isRank ? (
        <ol className="space-y-2">
          {order.map((key, i) => (
            <li key={key} className="flex items-center gap-2">
              <span className="flex-1">{i + 1}. {t(`priority.${key}`)}</span>
              <button type="button" className={plain} disabled={i === 0} onClick={() => move(i, -1)}
                aria-label={`${t('quiz.up')}: ${t(`priority.${key}`)}`}>↑</button>
              <button type="button" className={plain} disabled={i === order.length - 1} onClick={() => move(i, 1)}
                aria-label={`${t('quiz.down')}: ${t(`priority.${key}`)}`}>↓</button>
            </li>
          ))}
        </ol>
      ) : (
        <div className="grid gap-2">
          {options.map((key) => (
            <button key={key} type="button" aria-pressed={answers[id] === key} onClick={() => answer(key)}
              className={answers[id] === key ? filled : plain}>
              {t(`answer_${key}`)}
            </button>
          ))}
        </div>
      )}

      <div className="flex justify-between gap-2">
        <button type="button" className={plain} disabled={index === 0} onClick={() => setIndex(index - 1)}>
          {t('quiz.back')}
        </button>
        <button type="button" className={filled} onClick={forward}>
          {t(last ? 'quiz.finish' : 'quiz.next')}
        </button>
      </div>
    </div>
  );
}