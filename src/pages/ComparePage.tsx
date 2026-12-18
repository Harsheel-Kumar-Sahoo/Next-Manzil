// Job: weight sliders and a live-ordered institute list. Imports loader, storage and
// weighting; exports ComparePage.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadMeta, loadTable } from '../data/loader';
import type { Institute, Meta } from '../data/types';
import { useI18n } from '../i18n/I18nContext';
import { DEFAULT_WEIGHT } from '../lib/constants';
import { examFor } from '../lib/quota';
import { loadAnswers, loadProfile, loadWeights, saveWeights } from '../lib/storage';
import { rankInstitutes, weightsFromPriorities, type Weights } from '../lib/weighting';

const KEYS: (keyof Weights)[] = ['nirf', 'package', 'placement', 'fees', 'location'];
const DEFAULTS: Weights = {
  nirf: DEFAULT_WEIGHT, package: DEFAULT_WEIGHT, placement: DEFAULT_WEIGHT, fees: DEFAULT_WEIGHT, location: DEFAULT_WEIGHT,
};
const fromPriorities = (): Weights => {
  const order = loadAnswers().Q20;
  return order ? weightsFromPriorities(order.split('|')) : DEFAULTS;
};
const show = (value: number | null) => (value === null ? '—' : value.toLocaleString('en-IN'));

export default function ComparePage() {
  const { t } = useI18n();
  const [profile] = useState(loadProfile);
  const [weights, setWeights] = useState<Weights>(() => loadWeights() ?? fromPriorities());
  const [institutes, setInstitutes] = useState<Institute[] | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);

  useEffect(() => {
    Promise.all([loadTable('institutes'), loadMeta()]).then(([rows, m]) => { setInstitutes(rows); setMeta(m); });
  }, []);

  const change = (next: Weights) => { setWeights(next); saveWeights(next); };
  if (!institutes || !meta) return <p>…</p>;

  const candidates = institutes.filter((i) => examFor(i.type) === profile.exam);
  const ranked = rankInstitutes(candidates, weights, profile.homeState);

  return (
    <div className="space-y-4">
      <fieldset className="rounded-card border border-line bg-surface p-5">
        <legend className="px-2 text-xl font-semibold text-navy">{t('compare_institutes')}</legend>
        <p className="text-muted">{t('compare.hint')}</p>
        {KEYS.map((key) => (
          <label key={key} className="block py-2">
            <span className="flex justify-between gap-2">
              <span>{t(`weight.${key}`)}</span>
              <output className="font-serif font-bold tabular-nums">{weights[key]}</output>
            </span>
            <input type="range" min={0} max={10} step={1} value={weights[key]} className="mt-1 h-11 w-full accent-navy"
              onChange={(e) => change({ ...weights, [key]: Number(e.target.value) })} />
          </label>
        ))}
        <button type="button" onClick={() => change(fromPriorities())} className="min-h-11 rounded-small border border-navy px-4 text-navy">
          {t('compare.reset')}
        </button>
        <p className="mt-4 text-sm"><strong>{t('compare.weights')}:</strong>{' '}
          {KEYS.map((key) => `${t(`weight.${key}`)} ${weights[key]}`).join(' · ')}
        </p>
      </fieldset>

      {ranked.length === 0 && <p className="rounded-card bg-surface p-5">{t('compare.empty')}</p>}
      <ol className="space-y-3">
        {ranked.map(({ institute: i }, n) => (
          <li key={i.institute_id} className="rounded-card border border-line bg-surface p-5">
            <h2 className="text-xl" lang="en">{n + 1}. {i.name}</h2>
            <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
              <dt>{t('metric.state')}</dt><dd lang="en">{i.state}</dd>
              <dt>{t('metric.nirf')}</dt><dd className="font-serif font-bold tabular-nums">{show(i.nirf_engg_rank_sample)}</dd>
              <dt>{t('metric.package')}</dt><dd className="font-serif font-bold tabular-nums">{show(i.median_package_lpa_sample)}</dd>
              <dt>{t('metric.placement')}</dt><dd className="font-serif font-bold tabular-nums">{show(i.placement_pct_sample)}</dd>
              <dt>{t('metric.fees')}</dt><dd className="font-serif font-bold tabular-nums">{show(i.tuition_lakh_per_year_sample)}</dd>
            </dl>
            <p className="mt-2 text-sm" lang="en">{t('compare.placement_def')}: {i.placement_definition}</p>
            <p className="mt-1 text-sm text-muted" lang="en">
              {t('compare.source', { note: i.source_note })} ({i.data_status}). {t('data_updated')}: {meta.generated_at.slice(0, 10)}
            </p>
          </li>
        ))}
      </ol>
      <Link to="/list" className="flex min-h-11 items-center justify-center rounded-full bg-navy font-semibold"
        style={{ color: 'var(--surface)' }}>
        {t('compare.tolist')}
      </Link>
    </div>
  );
}