import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { Team } from './data/teams';
import type { Lang } from './i18n';
import type { Station } from './lib/types';

export interface Profile {
  name: string;
  station: Station;
}

export interface Toast {
  msg: string;
  undo?: () => void;
  bad?: boolean;
}

export interface AppState {
  profile: Profile | null;
  setProfile: (p: Profile) => Promise<void>;
  lang: Lang;
  setLang: (l: Lang) => Promise<void>;
  teams: Team[];
  reloadTeams: () => Promise<void>;
  teamName: (n: number) => string;
  toast: (t: Toast) => void;
  offlineReady: boolean;
}

export const Ctx = createContext<AppState>(null as unknown as AppState);
export const useApp = () => useContext(Ctx);

// ─── tiny hash router ───────────────────────────────────────────────────────
// #/            home        #/new?match=12   pick match + team
// #/scout/<id>  wizard      #/done/<id>      saved screen
// #/data        export      #/settings       settings     #/setup  first launch
export const go = (path: string) => {
  location.hash = '#/' + path.replace(/^\//, '');
};
export function parseHash(): { parts: string[]; query: URLSearchParams } {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, q] = h.split('?');
  return { parts: path.split('/').filter(Boolean), query: new URLSearchParams(q ?? '') };
}
