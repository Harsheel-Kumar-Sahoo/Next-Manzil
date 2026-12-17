// Job: profile form, saved as you type. Imports storage, states and useI18n; exports ProfilePage.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Category, Gender } from '../data/types';
import { useI18n } from '../i18n/I18nContext';
import type { Exam } from '../lib/quota';
import { STATES } from '../lib/states';
import { loadProfile, saveProfile, type Profile } from '../lib/storage';

const field = 'mt-1 min-h-11 w-full rounded-small border border-muted bg-surface px-4';

export default function ProfilePage() {
  const { t } = useI18n();
  const [profile, setProfile] = useState(loadProfile);
  const update = (change: Partial<Profile>) => {
    const next = { ...profile, ...change };
    setProfile(next);
    saveProfile(next);
  };

  return (
    <div className="space-y-4 rounded-card border border-line bg-surface p-5">
      <label className="block">{t('profile_exam')}
        <select className={field} value={profile.exam} onChange={(e) => update({ exam: e.target.value as Exam })}>
          <option>JEE Main</option>
          <option>JEE Advanced</option>
        </select>
      </label>
      <label className="block">{t('profile_category')}
        <select className={field} value={profile.category} onChange={(e) => update({ category: e.target.value as Category })}>
          {['OPEN', 'EWS', 'OBC-NCL', 'SC', 'ST'].map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="block">{t('profile_rank')}
        <input className={`${field} disabled:bg-panel`} inputMode="numeric" disabled={profile.noRank}
          value={profile.rank ?? ''} aria-describedby="rank-hint"
          onChange={(e) => update({ rank: Number(e.target.value.replace(/\D/g, '').slice(0, 7)) || null })} />
      </label>
      <p id="rank-hint" className="text-sm text-muted">
        {profile.category !== 'OPEN' && t('profile.category_hint')}
      </p>
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" className="h-5 w-5" checked={profile.noRank}
          onChange={(e) => update({ noRank: e.target.checked, rank: null })} />
        {t('no_rank_option')}
      </label>
      <label className="block">{t('profile_gender_quota')}
        <select className={field} value={profile.gender} onChange={(e) => update({ gender: e.target.value as Gender })}>
          <option value="GENDER_NEUTRAL">Gender-Neutral</option>
          <option value="FEMALE_ONLY">Female-Only</option>
        </select>
      </label>
      <label className="block">{t('profile_home_state')}
        <select className={field} value={profile.homeState} onChange={(e) => update({ homeState: e.target.value })}>
          <option value="">{t('profile.choose')}</option>
          {STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <p className="text-sm text-muted">{t('profile.saved')}</p>
      <Link to="/quiz" className="flex min-h-11 items-center justify-center rounded-full bg-navy px-6 font-semibold"
        style={{ color: 'var(--surface)' }}>
        {t('continue')}
      </Link>
    </div>
  );
}