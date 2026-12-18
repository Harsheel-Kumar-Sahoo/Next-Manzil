// Job: draft preference list with reorder buttons and Save as PDF (print). Imports loader,
// rules and storage; exports ListPage.
import { useEffect, useState } from 'react';
import TagBadge from '../components/TagBadge';
import { loadCutoffs, loadMeta, loadTable } from '../data/loader';
import { useI18n } from '../i18n/I18nContext';
import { moveItem } from '../lib/list';
import { examFor } from '../lib/quota';
import { buildOptions } from '../lib/results';
import { loadList, loadProfile, saveList } from '../lib/storage';

async function loadAll() {
  const [institutes, branches, programs, meta] = await Promise.all([
    loadTable('institutes'), loadTable('branches'), loadTable('programs'), loadMeta(),
  ]);
  const cutoffs = (await Promise.all(branches.map((b) => loadCutoffs(b.branch_id)))).flat();
  return { institutes, branches, programs, meta, cutoffs };
}

const small = 'min-h-11 min-w-11 rounded-small border border-line bg-surface px-3 text-navy hover:bg-panel disabled:opacity-40 print:hidden';

export default function ListPage() {
  const { t, lang } = useI18n();
  const [data, setData] = useState<Awaited<ReturnType<typeof loadAll>> | null>(null);
  const [profile] = useState(loadProfile);
  const [list, setList] = useState(loadList);
  const [pick, setPick] = useState('');

  useEffect(() => { loadAll().then(setData); }, []);
  if (!data) return <p>…</p>;

  const update = (next: string[]) => { setList(next); saveList(next); };
  const name = (id: string) => data.institutes.find((i) => i.institute_id === id)?.name ?? id;
  const branchOf = (id: string) => data.branches.find((b) => b.branch_id === id);
  const addable = data.programs.filter((p) => !list.includes(p.program_id) &&
    examFor(data.institutes.find((i) => i.institute_id === p.institute_id)?.type ?? 'IIT') === profile.exam);
  const rows = list.flatMap((id) => data.programs.filter((p) => p.program_id === id));
  const statuses = new Set<string>();

  return (
    <div className="space-y-4">
      <div className="hidden print:block">
        <h2 className="text-2xl">{t('list.title')}</h2>
        <p lang="en">{profile.exam} · {profile.category} · {profile.gender} {profile.homeState && `· ${profile.homeState}`}</p>
        <p>{t('list.printed', { date: new Date().toLocaleDateString('en-IN') })}</p>
      </div>
      <p className="print:hidden">{t('list.note')}</p>

      {rows.length === 0 && <p className="rounded-card bg-surface p-5">{t('list.empty')}</p>}
      <ol className="space-y-3">
        {rows.map((program, n) => {
          const cutoffs = data.cutoffs.filter((c) => c.branch_id === program.branch_id);
          cutoffs.forEach((c) => statuses.add(c.data_status));
          const option = buildOptions([program], data.institutes, cutoffs, profile)[0];
          const branch = branchOf(program.branch_id);
          return (
            <li key={program.program_id} className="rounded-card border border-line bg-surface p-4 print:break-inside-avoid">
              <p className="text-sm text-muted">{t('list.choice', { n: n + 1 })}</p>
              <p className="font-semibold" lang="en">{name(program.institute_id)}{option && ` (${option.quota})`}</p>
              <p><span lang="en">{branch?.name_en}</span>{lang !== 'en' && branch && ` · ${branch[`name_${lang}`]}`}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                {option?.tag && <TagBadge tag={option.tag} />}
                {option?.range && (
                  <span className="font-serif font-bold tabular-nums">
                    {option.range.lo.toLocaleString('en-IN')} – {option.range.hi.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className={small} disabled={n === 0} onClick={() => update(moveItem(list, n, -1))}
                  aria-label={`${t('list.up')}: ${name(program.institute_id)}`}>↑</button>
                <button type="button" className={small} disabled={n === rows.length - 1} onClick={() => update(moveItem(list, n, 1))}
                  aria-label={`${t('list.down')}: ${name(program.institute_id)}`}>↓</button>
                <button type="button" className={small} onClick={() => update(list.filter((id) => id !== program.program_id))}>
                  {t('list.remove')}
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="text-sm text-muted">
        {t('results.source', { status: [...statuses].join(', ') || '—' })}. {t('data_updated')}: {data.meta.generated_at.slice(0, 10)}
      </p>

      <div className="flex flex-wrap gap-2 print:hidden">
        <label className="flex-1">
          <span className="sr-only">{t('list.choose')}</span>
          <select value={pick} onChange={(e) => setPick(e.target.value)} className="min-h-11 w-full rounded-small border border-muted bg-surface px-4">
            <option value="">{t('list.choose')}</option>
            {addable.map((p) => (
              <option key={p.program_id} value={p.program_id}>{name(p.institute_id)} – {branchOf(p.branch_id)?.name_en}</option>
            ))}
          </select>
        </label>
        <button type="button" disabled={!pick} onClick={() => { update([...list, pick]); setPick(''); }}
          className="min-h-11 rounded-full bg-navy px-6 font-semibold text-surface disabled:opacity-40">
          {t('list.add')}
        </button>
      </div>
      <button type="button" onClick={() => window.print()} disabled={rows.length === 0}
        className="min-h-11 rounded-full border border-navy px-6 text-navy disabled:opacity-40 print:hidden">
        {t('export_pdf')}
      </button>
    </div>
  );
}