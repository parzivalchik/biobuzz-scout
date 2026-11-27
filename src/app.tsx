import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Team } from './data/teams';
import { setLangValue, t, type Lang } from './i18n';
import { allTeams, getKV, setKV } from './lib/db';
import { Ctx, go, parseHash, type AppState, type Profile, type Toast } from './state';
import { Setup } from './screens/Setup';
import { Home } from './screens/Home';
import { NewMatch } from './screens/NewMatch';
import { Wizard } from './screens/Wizard';
import { Done } from './screens/Done';
import { Data } from './screens/Data';
import { Settings } from './screens/Settings';

export function App() {
  const [ready, setReady] = useState(false);
  const [profile, setProfileState] = useState<Profile | null>(null);
  const [lang, setLangState] = useState<Lang>('en');
  const [teams, setTeams] = useState<Team[]>([]);
  const [route, setRoute] = useState(parseHash());
  const [toastState, setToast] = useState<Toast | null>(null);
  const [offlineReady, setOfflineReady] = useState(false);
  const toastTimer = useRef<number>();

  useEffect(() => {
    (async () => {
      const [p, l, tm] = await Promise.all([getKV<Profile | null>('profile', null), getKV<Lang>('lang', 'en'), allTeams()]);
      setLangValue(l);
      setLangState(l);
      setProfileState(p);
      setTeams(tm);
      setReady(true);
      // Ask the browser not to wipe our data when storage runs low.
      navigator.storage?.persist?.().catch(() => {});
    })();
    const onHash = () => {
      setRoute(parseHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(() => setOfflineReady(true)).catch(() => {});
    }
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const toast = useCallback((tt: Toast) => {
    setToast(tt);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), tt.undo ? 6000 : 3000);
  }, []);

  const state: AppState = useMemo(
    () => ({
      profile,
      setProfile: async (p) => {
        await setKV('profile', p);
        setProfileState(p);
      },
      lang,
      setLang: async (l) => {
        await setKV('lang', l);
        setLangValue(l);
        setLangState(l);
      },
      teams,
      reloadTeams: async () => setTeams(await allTeams()),
      teamName: (n) => teams.find((x) => x.number === n)?.name ?? '',
      toast,
      offlineReady,
    }),
    [profile, lang, teams, toast, offlineReady],
  );

  if (!ready) return <div class="loading">…</div>;

  const [page, arg] = route.parts;
  let view;
  if (!profile && page !== 'settings') view = <Setup />;
  else if (page === 'setup') view = <Setup />;
  else if (page === 'new') view = <NewMatch key={location.hash} query={route.query} />;
  else if (page === 'scout' && arg) view = <Wizard key={arg} id={arg} />;
  else if (page === 'done' && arg) view = <Done key={arg} id={arg} />;
  else if (page === 'data') view = <Data />;
  else if (page === 'settings') view = <Settings />;
  else view = <Home />;

  return (
    <Ctx.Provider value={state}>
      <div class="app" key={lang}>
        {view}
      </div>
      {toastState && (
        <div class={'toast' + (toastState.bad ? ' bad' : '')} role="status">
          <span>{toastState.msg}</span>
          {toastState.undo && (
            <button
              type="button"
              onClick={() => {
                toastState.undo!();
                setToast(null);
              }}
            >
              {t('undo')}
            </button>
          )}
        </div>
      )}
    </Ctx.Provider>
  );
}

export { go };
