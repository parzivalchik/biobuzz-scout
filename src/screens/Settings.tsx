import { useState } from 'preact/hooks';
import { t } from '../i18n';
import { deleteTeam, putTeam, restoreOfficialTeams } from '../lib/db';
import { go, useApp } from '../state';
import { Screen, StationBadge, TopBar } from '../components/ui';
import type { Team } from '../data/teams';

export function Settings() {
  const { profile, lang, setLang, teams, reloadTeams, toast, offlineReady } = useApp();
  const [num, setNum] = useState('');
  const [name, setName] = useState('');

  const add = async () => {
    const n = Number(num);
    if (!n) return;
    if (teams.some((x) => x.number === n)) return toast({ msg: t('teamExists'), bad: true });
    await putTeam({ number: n, name: name.trim() || String(n) });
    await reloadTeams();
    setNum('');
    setName('');
  };
  const remove = async (tm: Team) => {
    await deleteTeam(tm.number);
    await reloadTeams();
    toast({
      msg: `${t('removed')}: ${tm.number} ${tm.name}`,
      undo: async () => {
        await putTeam(tm);
        await reloadTeams();
      },
    });
  };
  const rename = async (tm: Team, newName: string) => {
    if (newName.trim() && newName.trim() !== tm.name) {
      await putTeam({ ...tm, name: newName.trim() });
      await reloadTeams();
    }
  };

  return (
    <Screen class="settings">
      <TopBar title={t('settings')} onBack={() => go('')} />

      {profile && (
        <button type="button" class="who setting-row" onClick={() => go('setup')}>
          <span>
            {profile.name} · <StationBadge s={profile.station} />
          </span>
          <span class="link">{t('change')} ›</span>
        </button>
      )}

      <h2 class="section">{t('language')}</h2>
      <div class="tiles two">
        <button type="button" class={'tile' + (lang === 'en' ? ' on' : '')} onClick={() => setLang('en')}>
          English
        </button>
        <button type="button" class={'tile' + (lang === 'ru' ? ' on' : '')} onClick={() => setLang('ru')}>
          Русский
        </button>
      </div>

      <h2 class="section">
        {t('teams')} ({teams.length})
      </h2>
      <div class="add-team">
        <input
          class="num"
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder={t('number')}
          value={num}
          onInput={(e) => setNum((e.target as HTMLInputElement).value.replace(/\D/g, ''))}
        />
        <input
          placeholder={t('name')}
          value={name}
          onInput={(e) => setName((e.target as HTMLInputElement).value)}
        />
        <button type="button" class="primary small" disabled={!Number(num)} onClick={add}>
          + {t('addTeam')}
        </button>
      </div>
      <div class="team-edit">
        {teams.map((tm) => (
          <div class="team-edit-row" key={tm.number}>
            <span class="team-num">{tm.number}</span>
            <input
              value={tm.name}
              aria-label={`${t('name')} ${tm.number}`}
              onBlur={(e) => rename(tm, (e.target as HTMLInputElement).value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
            />
            <button type="button" class="del" aria-label={`${t('remove')} ${tm.number}`} onClick={() => remove(tm)}>
              ✕
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        class="secondary"
        onClick={async () => {
          if (!confirm(t('confirmRestore'))) return;
          await restoreOfficialTeams();
          await reloadTeams();
        }}
      >
        {t('restoreTeams')}
      </button>

      <p class="hint">{t('storageWarn')}</p>
      <p class={'offline ' + (offlineReady ? 'ok' : '')}>
        {offlineReady ? t('offlineReady') : t('offlineNotYet')} · {t('version')} {__BUILD__}
      </p>
    </Screen>
  );
}
