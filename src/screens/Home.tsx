import { useEffect, useState } from 'preact/hooks';
import { t } from '../i18n';
import { allRecords, getKV } from '../lib/db';
import type { MatchRecord } from '../lib/types';
import { go, useApp } from '../state';
import { Screen, StationBadge } from '../components/ui';

export function Home() {
  const { profile, teamName, offlineReady } = useApp();
  const [records, setRecords] = useState<MatchRecord[] | null>(null);
  const [nextMatch, setNextMatch] = useState(1);

  useEffect(() => {
    allRecords().then(setRecords);
    getKV<number>('nextMatch', 1).then(setNextMatch);
  }, []);

  if (!profile) return null;
  const mine = records ?? [];
  const drafts = mine.filter((r) => !r.done).sort((a, b) => b.updatedAt - a.updatedAt);
  const doneCount = mine.filter((r) => r.done).length;

  return (
    <Screen class="home">
      <div class="who">
        <div>
          <div class="who-name">
            {t('hi')}, {profile.name}!
          </div>
          <div class="who-station">
            {t('watching')} <StationBadge s={profile.station} />
          </div>
        </div>
        <button type="button" class="link" onClick={() => go('setup')}>
          {t('change')}
        </button>
      </div>

      {drafts.map((d) => (
        <button type="button" key={d.id} class="resume" onClick={() => go('scout/' + d.id)}>
          <span class="resume-title">
            ↻ {t('continueMatch')} {d.match}
          </span>
          <span class="resume-sub">
            {d.team} {teamName(d.team)} · {t('notFinished')}
          </span>
        </button>
      ))}

      <button type="button" class="giant" onClick={() => go('new?match=' + nextMatch)}>
        <span class="giant-main">{t('scoutNext')}</span>
        <span class="giant-sub">
          {t('match')} {nextMatch}
        </span>
      </button>

      <p class="count-line">
        {t('savedOnPhone')} <b>{doneCount}</b>
      </p>

      <nav class="menu">
        <button type="button" onClick={() => go('data')}>
          {t('myData')}
        </button>
        <button type="button" onClick={() => go('settings')}>
          {t('settings')}
        </button>
      </nav>

      <p class={'offline ' + (offlineReady ? 'ok' : '')}>{offlineReady ? t('offlineReady') : t('offlineNotYet')}</p>
    </Screen>
  );
}
