// Job: printable document and deadline checklist with saved ticks. Imports loader and
// useI18n; exports ChecklistPage.
import { useEffect, useState } from 'react';
import { WarningIcon } from '../components/Icons';
import { loadTable } from '../data/loader';
import type { ChecklistItem } from '../data/types';
import { useI18n } from '../i18n/I18nContext';

function loadTicks(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem('nm.checked') ?? '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export default function ChecklistPage() {
  const { t } = useI18n();
  const [items, setItems] = useState<ChecklistItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [ticks, setTicks] = useState(loadTicks);

  useEffect(() => { loadTable('checklist').then(setItems).catch(() => setFailed(true)); }, []);
  if (failed) return <p role="alert">{t('results.error')}</p>;
  if (!items) return <p>…</p>;

  const toggle = (id: string) => {
    const next = ticks.includes(id) ? ticks.filter((x) => x !== id) : [...ticks, id];
    setTicks(next);
    try { localStorage.setItem('nm.checked', JSON.stringify(next)); } catch { /* storage blocked */ }
  };
  const done = items.filter((i) => ticks.includes(i.item_id)).length;
  const progress = t('checklist.progress', { done, total: items.length });

  return (
    <div className="space-y-4">
      <h2 className="hidden text-2xl print:block">{t('checklist.title')}</h2>
      <div className="print:hidden">
        <p>{progress}</p>
        <progress className="h-2 w-full accent-navy" value={done} max={items.length} aria-label={progress} />
      </div>

      {(['document', 'step'] as const).map((type) => (
        <section key={type} className="rounded-card border border-line bg-surface p-5 print:break-inside-avoid">
          <h2 className="text-xl">{t(type === 'document' ? 'checklist.documents' : 'checklist.steps')}</h2>
          <ul>
            {items.filter((i) => i.type === type).map((item) => {
              const sample = item.data_status.toUpperCase().startsWith('SAMPLE');
              return (
                <li key={item.item_id} className="border-t border-line py-3 first:border-t-0">
                  <label className="flex min-h-11 items-start gap-4">
                    <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={ticks.includes(item.item_id)}
                      onChange={() => toggle(item.item_id)} />
                    <span lang="en">
                      <span className="font-semibold">{item.title_en}</span>
                      <span className="block">{item.detail_en}</span>
                    </span>
                  </label>
                  <p className="ml-9 mt-1 text-sm text-muted" lang="en">
                    {item.sample_date && `${t('checklist.sample_date', { date: item.sample_date })} · `}
                    {t('checklist.source', { source: item.source })} · {t('checklist.updated', { date: item.last_updated })}
                  </p>
                  <p className="ml-9 flex flex-wrap items-center gap-2 text-sm text-muted" lang="en">
                    <span className={`inline-flex items-center gap-1 font-semibold ${sample ? 'text-moderate' : 'text-safe'}`}>
                      {sample && <WarningIcon />}{t(sample ? 'trust.sample' : 'trust.official')}
                    </span>
                    {item.note}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <button type="button" onClick={() => window.print()}
        className="min-h-11 rounded-full border border-navy px-6 text-navy print:hidden">
        {t('export_pdf')}
      </button>
    </div>
  );
}