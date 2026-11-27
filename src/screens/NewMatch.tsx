import { useMemo, useState } from 'preact/hooks';
import { FIELDS, GAME, defaultValue } from '../game';
import { t } from '../i18n';
import { allRecords, deviceId, putRecord, setKV, uuid } from '../lib/db';
import { buzz } from '../lib/share';
import type { MatchRecord } from '../lib/types';
import { go, useApp } from '../state';
import { Screen, StationBadge, TopBar } from '../components/ui';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'];

export function NewMatch({ query }: { query: URLSearchParams }) {
  const { profile, teams, toast } = useApp();
  const initial = Number(query.get('match')) || 1;
  const [step, setStep] = useState<'match' | 'team'>(query.get('skip') === '1' ? 'team' : 'match');
  const [digits, setDigits] = useState(String(initial));
  const [fresh, setFresh] = useState(true); // first key press replaces the suggested number
  const [search, setSearch] = useState('');
  const [dupe, setDupe] = useState<{ team: number; rec: MatchRecord } | null>(null);
  const match = Number(digits) || 0;

  const press = (k: string) => {
    buzz(8);
    if (k === 'OK') {
      if (match > 0) setStep('team');
      return;
    }
    if (k === '⌫') {
      setDigits(fresh ? '' : digits.slice(0, -1));
    } else {
      const next = (fresh ? '' : digits) + k;
      if (next.length <= 3) setDigits(next.replace(/^0+/, ''));
    }
    setFresh(false);
  };

  const q = search.trim().toLowerCase();
  const list = useMemo(
    () =>
      q
        ? teams.filter((tm) => String(tm.number).startsWith(q) || tm.name.toLowerCase().includes(q))
        : teams,
    [q, teams],
  );
  const typedNumber = /^\d{3,6}$/.test(q) && !teams.some((tm) => String(tm.number) === q) ? Number(q) : null;

  const start = async (team: number, force = false) => {
    if (!profile) return;
    if (!force) {
      const existing = (await allRecords()).find((r) => r.match === match && r.team === team);
      if (existing) {
        setDupe({ team, rec: existing });
        return;
      }
    }
    try {
      const now = Date.now();
      const rec: MatchRecord = {
        id: uuid(),
        kind: 'match',
        event: GAME.eventCode,
        match,
        team,
        station: profile.station,
        scout: profile.name,
        deviceId: await deviceId(),
        createdAt: now,
        updatedAt: now,
        values: Object.fromEntries(FIELDS.map((f) => [f.id, defaultValue(f)])),
        tags: [],
        note: '',
        done: false,
        step: 0,
      };
      await putRecord(rec);
      await setKV('nextMatch', match); // if they exit early, home still suggests this match
      go('scout/' + rec.id);
    } catch {
      toast({ msg: t('saveError'), bad: true });
    }
  };

  if (step === 'match') {
    return (
      <Screen class="pad-screen">
        <TopBar title={t('matchNumber')} onBack={() => go('')} />
        <p class="hint center">{t('matchNumberHint')}</p>
        <div class={'pad-display' + (fresh ? ' fresh' : '')} aria-live="polite">
          {digits || '–'}
        </div>
        <div class="keypad">
          {KEYS.map((k) => (
            <button
              type="button"
              key={k}
              class={k === 'OK' ? 'ok' : k === '⌫' ? 'bksp' : ''}
              disabled={k === 'OK' && match <= 0}
              aria-label={k === '⌫' ? 'Delete' : k}
              onClick={() => press(k)}
            >
              {k === 'OK' ? t('next') : k}
            </button>
          ))}
        </div>
      </Screen>
    );
  }

  return (
    <Screen class="team-screen">
      <TopBar
        title={`${t('match')} ${match}`}
        onBack={() => (query.get('skip') === '1' ? go('') : (setStep('match'), setDupe(null)))}
      />
      <p class="q">
        {t('whichTeam')} {profile && <StationBadge s={profile.station} />}
      </p>
      <input
        class="big-input"
        type="search"
        inputMode="search"
        placeholder={t('searchTeam')}
        value={search}
        onInput={(e) => (setSearch((e.target as HTMLInputElement).value), setDupe(null))}
      />

      {dupe && (
        <div class="warn">
          <p>{t('alreadyScouted')}</p>
          <button type="button" class="primary" onClick={() => go('scout/' + dupe.rec.id)}>
            {t('editThis')}
          </button>
          <button type="button" class="link" onClick={() => start(dupe.team, true)}>
            {t('scoutMatch')} {match} → {dupe.team}
          </button>
        </div>
      )}

      <div class="team-list">
        {typedNumber && (
          <button type="button" class="team-row" onClick={() => start(typedNumber)}>
            <span class="team-num">{typedNumber}</span>
            <span class="team-name">{t('addTeamAnyway')} {typedNumber}</span>
          </button>
        )}
        {list.map((tm) => (
          <button type="button" key={tm.number} class={'team-row' + (tm.us ? ' us' : '')} onClick={() => start(tm.number)}>
            <span class="team-num">{tm.number}</span>
            <span class="team-name">
              {tm.name}
              {tm.us && <span class="us-tag">{t('us')}</span>}
            </span>
          </button>
        ))}
        {!list.length && !typedNumber && <p class="hint">{t('noTeamFound')}</p>}
      </div>
    </Screen>
  );
}
