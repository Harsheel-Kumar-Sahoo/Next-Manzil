// Job: opening and closing rank chart with a table fallback. Imports types and useI18n;
// exports TrendChart (lazy-loaded).
import type { Cutoff } from '../data/types';
import { useI18n } from '../i18n/I18nContext';

const YEARS = [2024, 2025, 2026];
const x = (year: number) => 60 + YEARS.indexOf(year) * 120;

export default function TrendChart({ rows }: { rows: Cutoff[] }) {
  const { t } = useI18n();
  const max = Math.max(...rows.map((r) => r.closing_rank), 1);
  const y = (rank: number) => 150 - (rank / max) * 130;
  const points = (key: 'opening_rank' | 'closing_rank') => rows.map((r) => `${x(r.year)},${y(r[key])}`).join(' ');

  return (
    <figure className="mt-2">
      <svg viewBox="0 0 360 180" className="w-full text-navy" aria-hidden="true">
        <line x1="20" y1="150" x2="340" y2="150" stroke="var(--line)" />
        {YEARS.map((year) => (
          <text key={year} x={x(year)} y="170" textAnchor="middle" fontSize="12" fill="currentColor">{year}</text>
        ))}
        <polyline points={points('closing_rank')} fill="none" stroke="var(--navy)" strokeWidth="2" />
        <polyline points={points('opening_rank')} fill="none" stroke="var(--gold)" strokeWidth="2" strokeDasharray="6 4" />
        {rows.map((r) => (
          <g key={r.year}>
            <rect x={x(r.year) - 4} y={y(r.closing_rank) - 4} width="8" height="8" fill="var(--navy)" />
            <circle cx={x(r.year)} cy={y(r.opening_rank)} r="4" fill="var(--gold)" />
          </g>
        ))}
      </svg>
      <table className="w-full text-left text-sm">
        <thead>
          <tr><th>{t('trend.year')}</th><th>{t('trend.opening')}</th><th>{t('trend.closing')}</th></tr>
        </thead>
        <tbody className="font-serif tabular-nums">
          {rows.map((r) => (
            <tr key={r.year}>
              <td>{r.year}</td>
              <td>{r.opening_rank.toLocaleString('en-IN')}</td>
              <td>{r.closing_rank.toLocaleString('en-IN')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}