export type Station = 'R1' | 'R2' | 'B1' | 'B2';
export const STATIONS: Station[] = ['R1', 'R2', 'B1', 'B2'];

export type Value = number | boolean | string;

/** One scout's observation of one robot in one match. */
export interface MatchRecord {
  id: string; // UUID — the merge key
  kind: 'match';
  event: string;
  match: number;
  team: number;
  station: Station;
  scout: string;
  deviceId: string;
  createdAt: number; // ms since epoch
  updatedAt: number;
  values: Record<string, Value>;
  tags: string[];
  note: string;
  /** false while the scout is still in the wizard */
  done: boolean;
  /** wizard step to resume at */
  step: number;
  /** set on the scout's phone once the lead confirmed receipt */
  sentAt?: number;
}
