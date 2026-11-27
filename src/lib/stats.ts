import { FIELDS, fieldPoints, type Field, type Period } from '../game';
import type { MatchRecord } from './types';

export interface Points {
  auto: number;
  teleop: number;
  endgame: number;
  total: number;
}

export function recordPoints(r: MatchRecord, fields: Field[] = FIELDS): Points {
  const p: Points = { auto: 0, teleop: 0, endgame: 0, total: 0 };
  for (const f of fields) {
    const pts = fieldPoints(f, r.values[f.id]);
    p[f.period as Period] += pts;
    p.total += pts;
  }
  return p;
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const stdev = (xs: number[]) => {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1));
};

export interface FieldStat {
  /** counter: average count. yesno: fraction of matches with Yes (0–1). pick: average points. */
  avg: number;
  max: number;
  /** pick fields: how many times each option was chosen */
  counts?: Record<string, number>;
}

export interface TeamStats {
  team: number;
  matches: number;
  fields: Record<string, FieldStat>;
  avg: Points;
  maxTotal: number;
  minTotal: number;
  /** sample standard deviation of total points — lower = more consistent */
  stdTotal: number;
  /** matches tagged "died" */
  breakdowns: number;
  tags: Record<string, number>;
}

/**
 * Aggregate finished match records for ONE team.
 * If several scouts watched the same team in the same match, their entries are
 * averaged into one so that match isn't counted twice.
 */
export function teamStats(team: number, records: MatchRecord[], fields: Field[] = FIELDS): TeamStats {
  const mine = records.filter((r) => r.team === team && r.done);

  // collapse duplicate observations of the same match
  const byMatch = new Map<number, MatchRecord[]>();
  for (const r of mine) byMatch.set(r.match, [...(byMatch.get(r.match) ?? []), r]);
  const groups = [...byMatch.values()];

  const fieldStats: Record<string, FieldStat> = {};
  for (const f of fields) {
    const perMatch = groups.map((g) =>
      mean(
        g.map((r) => {
          const v = r.values[f.id];
          if (f.type === 'counter') return Number(v) || 0;
          if (f.type === 'yesno') return v === true ? 1 : 0;
          return fieldPoints(f, v);
        }),
      ),
    );
    const st: FieldStat = { avg: mean(perMatch), max: perMatch.length ? Math.max(...perMatch) : 0 };
    if (f.type === 'pick') {
      st.counts = {};
      for (const r of mine) {
        const v = String(r.values[f.id] ?? '');
        st.counts[v] = (st.counts[v] ?? 0) + 1;
      }
    }
    fieldStats[f.id] = st;
  }

  const pts = groups.map((g) => {
    const ps = g.map((r) => recordPoints(r, fields));
    return {
      auto: mean(ps.map((p) => p.auto)),
      teleop: mean(ps.map((p) => p.teleop)),
      endgame: mean(ps.map((p) => p.endgame)),
      total: mean(ps.map((p) => p.total)),
    };
  });
  const totals = pts.map((p) => p.total);

  const tags: Record<string, number> = {};
  for (const g of groups) {
    const set = new Set(g.flatMap((r) => r.tags));
    for (const tg of set) tags[tg] = (tags[tg] ?? 0) + 1;
  }

  return {
    team,
    matches: groups.length,
    fields: fieldStats,
    avg: {
      auto: mean(pts.map((p) => p.auto)),
      teleop: mean(pts.map((p) => p.teleop)),
      endgame: mean(pts.map((p) => p.endgame)),
      total: mean(totals),
    },
    maxTotal: totals.length ? Math.max(...totals) : 0,
    minTotal: totals.length ? Math.min(...totals) : 0,
    stdTotal: stdev(totals),
    breakdowns: tags['died'] ?? 0,
    tags,
  };
}
