import { useEffect, useState } from 'preact/hooks';
import { GAME } from '../game';
import { t } from '../i18n';
import { toCSV, toSheetsCSV, localTime } from '../lib/csv';
import { allRecords, allTeams, deleteRecord, putRecord, putRecords } from '../lib/db';
import { extractRecords, mergeRecords } from '../lib/merge';
import { shareOrDownload, stamp } from '../lib/share';
import { recordPoints } from '../lib/stats';
import type { MatchRecord } from '../lib/types';
import { go, useApp } from '../state';
import { Screen, TopBar } from '../components/ui';

export function Data() {
  const { teamName, toast, profile } = useApp();
  const [records, setRecords] = useState<MatchRecord[]>([]);
  const reload = () => allRecords().then(setRecords);
  useEffect(() => {
    reload();
  }, []);

  const who = (profile?.name ?? 'scout').replace(/[^\p{L}\p{N}_-]+/gu, '');
  const base = `${GAME.eventCode}-${who}-${stamp()}`;

  const exportJson = async () => {
    const payload = {
      app: 'biobuzz-scout',
      version: 1,
      event: GAME.eventCode,
      exportedAt: new Date().toISOString(),
      exportedBy: profile?.name,
      records: await allRecords(),
      teams: await allTeams(),
    };
    await shareOrDownload(`${base}.json`, JSON.stringify(payload), 'application/json');
  };
  const exportCsv = async (sheets: boolean) => {
    const [rs, tm] = await Promise.all([allRecords(), allTeams()]);
    const text = sheets ? toSheetsCSV(rs, tm) : toCSV(rs, tm);
    await shareOrDownload(`${base}${sheets ? '-sheets' : ''}.csv`, text, 'text/csv');
  };
  const importJson = async (file: File) => {
    try {
      const list = extractRecords(JSON.parse(await file.text()));
      if (!list) throw new Error('bad');
      const res = mergeRecords(await allRecords(), list);
      if (!res.added && !res.updated && !res.unchanged) throw new Error('bad');
      await putRecords(res.toWrite);
      await reload();
      toast({ msg: `${t('imported')}: ${res.added} ${t('new')}, ${res.updated} ${t('updated')}, ${res.unchanged} ${t('same')}` });
    } catch {
      toast({ msg: t('importFailed'), bad: true });
    }
  };

  return (
    <Screen class="data">
      <TopBar title={t('dataTitle')} onBack={() => go('')} />

      <div class="stack">
        <button type="button" class="primary" onClick={() => exportCsv(true)}>
          {t('exportSheets')}
        </button>
        <div class="row2">
          <button type="button" class="secondary" onClick={exportJson}>
            {t('exportJson')}
          </button>
          <button type="button" class="secondary" onClick={() => exportCsv(false)}>
            {t('exportCsv')}
          </button>
        </div>
        <label class="secondary file-btn">
          {t('importJson')}
          <input
            type="file"
            accept="application/json,.json"
            onChange={(e) => {
              const input = e.target as HTMLInputElement;
              const f = input.files?.[0];
              if (f) importJson(f);
              input.value = '';
            }}
          />
        </label>
      </div>

      <h2 class="section">
        {t('dataTitle')} ({records.length})
      </h2>
      {!records.length && <p class="hint">{t('noMatchesYet')}</p>}
      <div class="rec-list">
        {records
          .slice()
          .reverse()
          .map((r) => (
            <div class="rec" key={r.id}>
              <button
                type="button"
                class="rec-main"
                onClick={async () => {
                  await putRecord({ ...r, step: r.done ? 0 : r.step });
                  go('scout/' + r.id);
                }}
              >
                <span class="rec-title">
                  {t('match')} {r.match} · <b>{r.team}</b> {teamName(r.team)}
                </span>
                <span class="rec-sub">
                  {r.scout} · {r.station} · {localTime(r.updatedAt).slice(5, 16)} ·{' '}
                  {r.done ? `${recordPoints(r).total} ${t('points')}` : <em class="draft">{t('draft')}</em>}
                </span>
              </button>
              <button
                type="button"
                class="del"
                aria-label={t('delete')}
                onClick={async () => {
                  if (!confirm(t('confirmDelete'))) return;
                  await deleteRecord(r.id);
                  reload();
                }}
              >
                🗑
              </button>
            </div>
          ))}
      </div>
    </Screen>
  );
}
