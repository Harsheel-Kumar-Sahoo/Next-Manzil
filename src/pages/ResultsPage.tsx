// Job: branches ordered by interest, each option tagged by rank. Imports loader, rules,
// TagBadge and a lazy TrendChart; exports ResultsPage.
import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import TagBadge from '../components/TagBadge';
import { loadCutoffs, loadMeta, loadTable } from '../data/loader';
import { useI18n } from '../i18n/I18nContext';
import { filterByTag, type Tag } from '../lib/feasibility';
import { reasonFor, scoreBranches } from '../lib/quiz';
import { buildOptions, type Option } from '../lib/results';
import { loadAnswers, loadProfile } from '../lib/storage';

const TrendChart = lazy(() => import('../components/TrendChart'));
const FILTERS = ['all', 'safe', 'moderate', 'ambitious'] as const;

async function loadAll() {
  const [institutes, branches, programs, questions, weights, notes, meta] = await Promise.all([
    loadTable('institutes'), loadTable('branches'), loadTable('programs'), loadTable('quiz_questions'),
    loadTable('branch_weights'), loadTable('year_notes'), loadMeta(),
  ]);
  const cutoffs = (await Promise.all(branches.map((b) => loadCutoffs(b.branch_id)))).flat();
  return { institutes, branches, programs, questions, weights, notes, meta, cutoffs };
}
type Data = Awaited<ReturnType<typeof loadAll>>;

function OptionRow({ option, data }: { option: Option; data: Data }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const { program, institute, range, rows, tag, limited, quota } = option;
  const notes = data.notes.filter((n) =>
    ['rounds', 'programs', program.program_id].includes(n.applies_to) ||
    (n.applies_to === 'new_programs' && program.introduced_year === 2026));

  return (
    <li className="border-t border-line py-4">
      <p lang="en" className="font-semibold">{institute.name} ({quota})</p>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        {tag && <TagBadge tag={tag} />}
        {limited && <span className="text-sm text-muted">{t('results.limited')}</span>}
      </div>
      {range ? (
        <>
          <p className="mt-1">{t('closing_range')}:{' '}
            <span className="font-serif font-bold tabular-nums">
              {range.lo.toLocaleString('en-IN')} – {range.hi.toLocaleString('en-IN')}
            </span>
          </p>
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="min-h-11 text-gold underline">
            {t('view_trend')}
          </button>
        </>
      ) : <p className="mt-1 text-muted">{t('results.nocutoff')}</p>}
      {open && (
        <div>
          <Suspense fallback={<p>…</p>}><TrendChart rows={rows} /></Suspense>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {notes.map((n) => (
              <li key={n.note_en} lang="en">
                {n.year}: {n.note_en} {n.status === 'REPORTED_UNVERIFIED' && `(${t('trend.unverified')})`}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-muted">
            {t('results.source', { status: [...new Set(rows.map((r) => r.data_status))].join(', ') })}.{' '}
            {t('data_updated')}: {data.meta.generated_at.slice(0, 10)}
          </p>
        </div>
      )}
    </li>
  );
}

export default function ResultsPage() {
  const { t, lang } = useI18n();
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<Tag | 'all'>('all');
  const [showUnlikely, setShowUnlikely] = useState(false);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [profile] = useState(loadProfile);
  const [answers] = useState(loadAnswers);

  useEffect(() => { loadAll().then(setData).catch(() => setFailed(true)); }, []);

  if (failed) return <p role="alert">{t('results.error')}</p>;
  if (!data) return <p>…</p>;

  const scores = scoreBranches(answers, data.questions, data.weights, data.branches.map((b) => b.branch_id));
  const cards = scores.map((score) => {
    const all = buildOptions(data.programs.filter((p) => p.branch_id === score.branchId), data.institutes, data.cutoffs, profile);
    return { score, branch: data.branches.find((b) => b.branch_id === score.branchId)!, options: filterByTag(all, filter, showUnlikely) };
  }).filter((card) => card.options.length > 0);
  const hasRank = !profile.noRank && profile.rank !== null;
  const chip = 'min-h-11 rounded-full border border-navy px-4';

  return (
    <div className="space-y-4">
      <section className="rounded-card border border-line bg-panel p-4">
        <p lang="en">
          {[profile.exam, hasRank && `#${profile.rank}`, profile.category, profile.gender, profile.homeState].filter(Boolean).join(' · ')}
        </p>
        <Link to="/profile" className="inline-flex min-h-11 items-center underline">{t('edit')}</Link>
      </section>
      <p>{t('results_subtitle')}</p>
      {Object.keys(answers).length === 0 && <Link to="/quiz" className="block min-h-11 underline">{t('results.quiz')}</Link>}
      {!profile.homeState && <p className="text-muted">{t('results.state')}</p>}

      {hasRank && (
        <>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
                className={`${chip} ${filter === f ? 'bg-navy text-surface underline' : 'bg-surface text-navy'}`}>
                {t(f === 'all' ? 'filter_all' : `tag_${f}`)}
              </button>
            ))}
          </div>
          <label className="flex min-h-11 items-center gap-2">
            <input type="checkbox" className="h-5 w-5" checked={showUnlikely} onChange={(e) => setShowUnlikely(e.target.checked)} />
            {t('results.unlikely')}
          </label>
        </>
      )}

      {cards.length === 0 && <p className="rounded-card bg-surface p-5">{t('empty_filter')}</p>}
      {cards.map(({ score, branch, options }) => (
        <section key={branch.branch_id} className="rounded-card border border-line bg-surface p-5">
          <h2 className="text-xl" lang="en">{branch.name_en}</h2>
          {lang !== 'en' && <p>{branch[`name_${lang}`]}</p>}
          <p className="my-2 text-muted">{reasonFor(score, data.questions, lang, t)}</p>
          <ul>
            {(expanded.includes(branch.branch_id) ? options : options.slice(0, 3)).map((option) => (
              <OptionRow key={option.program.program_id} option={option} data={data} />
            ))}
          </ul>
          {options.length > 3 && !expanded.includes(branch.branch_id) && (
            <button type="button" className={`${chip} text-navy`} onClick={() => setExpanded([...expanded, branch.branch_id])}>
              {t('results.more', { count: options.length })}
            </button>
          )}
        </section>
      ))}

      <div className="sticky bottom-0 bg-cream py-2 text-center">
        <Link to="/compare" className="flex min-h-11 items-center justify-center rounded-full bg-navy font-semibold"
          style={{ color: 'var(--surface)' }}>
          {t('compare_institutes')}
        </Link>
        <p className="mt-1 text-sm text-muted">{t('privacy_line')}</p>
      </div>
    </div>
  );
}