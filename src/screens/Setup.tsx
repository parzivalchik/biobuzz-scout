import { useState } from 'preact/hooks';
import { t } from '../i18n';
import { STATIONS, type Station } from '../lib/types';
import { go, useApp } from '../state';
import { Screen } from '../components/ui';

export function Setup() {
  const { profile, setProfile, lang, setLang } = useApp();
  const [name, setName] = useState(profile?.name ?? '');
  const [station, setStation] = useState<Station | null>(profile?.station ?? null);
  const ok = name.trim().length > 0 && station;

  return (
    <Screen class="setup">
      <div class="lang-switch">
        <button type="button" class={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>
          EN
        </button>
        <button type="button" class={lang === 'ru' ? 'on' : ''} onClick={() => setLang('ru')}>
          RU
        </button>
      </div>
      <h1 class="hero-title">{t('welcome')}</h1>

      <label class="q" for="scout-name">
        {t('yourName')}
      </label>
      <input
        id="scout-name"
        class="big-input"
        value={name}
        autocomplete="given-name"
        autocapitalize="words"
        enterkeyhint="done"
        placeholder={t('namePlaceholder')}
        onInput={(e) => setName((e.target as HTMLInputElement).value)}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
      />

      <p class="q">{t('whichRobot')}</p>
      <p class="hint">{t('whichRobotHint')}</p>
      <div class="stations">
        {STATIONS.map((s) => (
          <button
            type="button"
            key={s}
            class={`station ${s[0] === 'R' ? 'red' : 'blue'}` + (station === s ? ' on' : '')}
            aria-pressed={station === s}
            onClick={() => setStation(s)}
          >
            {t(s)}
          </button>
        ))}
      </div>

      <div class="bottom">
        <button
          type="button"
          class="primary"
          disabled={!ok}
          onClick={async () => {
            await setProfile({ name: name.trim(), station: station! });
            go('');
          }}
        >
          {t('start')} →
        </button>
      </div>
    </Screen>
  );
}
