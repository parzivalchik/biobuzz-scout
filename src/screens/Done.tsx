import { useEffect, useState } from 'preact/hooks';
import { t } from '../i18n';
import { getRecord, putRecord } from '../lib/db';
import { recordPoints } from '../lib/stats';
import type { MatchRecord } from '../lib/types';
import { go, useApp } from '../state';
import { Screen } from '../components/ui';

export function Done({ id }: { id: string }) {
  const { teamName } = useApp();
  const [rec, setRec] = useState<MatchRecord | null>(null);
  useEffect(() => {
    getRecord(id).then((r) => (r ? setRec(r) : go('')));
  }, [id]);
  if (!rec) return null;
  const p = recordPoints(rec);
  const nextNo = rec.match + 1;

  return (
    <Screen class="done">
      <div class="big-check" aria-hidden="true">
        ✓
      </div>
      <h1 class="saved">{t('saved')}</h1>
      <p class="hint center">{t('savedHint')}</p>
      <div class="summary">
        <div>
          {t('match')} <b>{rec.match}</b> · <b>{rec.team}</b> {teamName(rec.team)}
        </div>
        <div class="summary-pts">
          {t('auto')} {p.auto} · {t('teleop')} {p.teleop} · {t('endgame')} {p.endgame} ·{' '}
          <b>
            {t('total')} {p.total} {t('points')}
          </b>
        </div>
      </div>

      <div class="bottom stack">
        <button type="button" class="primary finish" onClick={() => go(`new?match=${nextNo}&skip=1`)}>
          {t('scoutMatch')} {nextNo} →
        </button>
        <button
          type="button"
          class="secondary"
          onClick={async () => {
            await putRecord({ ...rec, step: 0 });
            go('scout/' + rec.id);
          }}
        >
          {t('editThis')}
        </button>
        <button type="button" class="link" onClick={() => go('')}>
          {t('home')}
        </button>
      </div>
    </Screen>
  );
}
