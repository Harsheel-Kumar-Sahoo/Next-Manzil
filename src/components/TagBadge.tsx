// Job: feasibility tag as icon plus word. Imports icons and useI18n; exports TagBadge.
import { useI18n } from '../i18n/I18nContext';
import type { Tag } from '../lib/feasibility';
import { CheckIcon, HalfCircleIcon, TrendingUpIcon, WarningIcon } from './Icons';

const STYLES = {
  safe: ['bg-safe-bg text-safe', CheckIcon, 'tag_safe'],
  moderate: ['bg-moderate-bg text-moderate', HalfCircleIcon, 'tag_moderate'],
  ambitious: ['bg-ambitious-bg text-ambitious', TrendingUpIcon, 'tag_ambitious'],
  unlikely: ['bg-panel text-muted', WarningIcon, 'tag.unlikely'],
} as const;

export default function TagBadge({ tag }: { tag: Tag }) {
  const { t } = useI18n();
  const [style, Icon, key] = STYLES[tag];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm font-semibold ${style}`}>
      <Icon />{t(key)}
    </span>
  );
}