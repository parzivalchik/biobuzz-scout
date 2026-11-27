import { describe, expect, it } from 'vitest';
import type { Field } from '../game';
import { extractRecords, mergeRecords } from './merge';
import { recordPoints, teamStats } from './stats';
import { toCSV, toSheetsCSV } from './csv';
import type { MatchRecord } from './types';

// Fixed test fields so these tests don't break when game.ts gets real values.
const F: Field[] = [
  { id: 'a_hive', period: 'auto', type: 'counter', points: 5, label: { en: 'A', ru: 'A' }, help: { en: '', ru: '' } },
  { id: 'a_leave', period: 'auto', type: 'yesno', points: 3, label: { en: 'L', ru: 'L' }, help: { en: '', ru: '' } },
  { id: 't_hive', period: 'teleop', type: 'counter', points: 2, label: { en: 'T', ru: 'T' }, help: { en: '', ru: '' } },
  {
    id: 'end',
    period: 'endgame',
    type: 'pick',
    label: { en: 'E', ru: 'E' },
    help: { en: '', ru: '' },
    options: [
      { id: 'none', label: { en: 'n', ru: 'n' }, points: 0 },
      { id: 'park', label: { en: 'p', ru: 'p' }, points: 10 },
    ],
  },
];

let n = 0;
const rec = (o: Partial<MatchRecord> & { values?: MatchRecord['values'] }): MatchRecord => ({
  id: o.id ?? `id-${++n}`,
  kind: 'match',
  event: 'KZALQ2',
  match: 1,
  team: 100,
  station: 'R1',
  scout: 'Ann',
  deviceId: 'dev',
  createdAt: 1000,
  updatedAt: 1000,
  tags: [],
  note: '',
  done: true,
  step: 3,
  ...o,
  values: { a_hive: 0, a_leave: false, t_hive: 0, end: 'none', ...o.values },
});

describe('recordPoints', () => {
  it('adds counter, yes/no and pick-one points per period', () => {
    const p = recordPoints(rec({ values: { a_hive: 2, a_leave: true, t_hive: 4, end: 'park' } }), F);
    expect(p).toEqual({ auto: 13, teleop: 8, endgame: 10, total: 31 });
  });
  it('treats missing / garbage values as zero', () => {
    const r = rec({});
    r.values = { a_hive: 'x' as unknown as number };
    expect(recordPoints(r, F).total).toBe(0);
  });
});

describe('teamStats', () => {
  const rs = [
    rec({ match: 1, values: { a_hive: 2, t_hive: 5, a_leave: true, end: 'park' } }), // 10+3+10+10 = 33
    rec({ match: 2, values: { a_hive: 0, t_hive: 10, end: 'none' }, tags: ['died'] }), // 20
    rec({ match: 3, values: { a_hive: 4, t_hive: 0, a_leave: true, end: 'park' } }), // 20+3+10 = 33
    rec({ match: 4, team: 200, values: { a_hive: 9 } }), // other team
    rec({ match: 5, done: false, values: { a_hive: 9 } }), // unfinished — ignored
  ];
  const s = teamStats(100, rs, F);

  it('counts only finished matches of that team', () => {
    expect(s.matches).toBe(3);
  });
  it('averages counters and max', () => {
    expect(s.fields.a_hive.avg).toBeCloseTo(2);
    expect(s.fields.a_hive.max).toBe(4);
    expect(s.fields.t_hive.avg).toBeCloseTo(5);
  });
  it('turns yes/no into a rate', () => {
    expect(s.fields.a_leave.avg).toBeCloseTo(2 / 3);
  });
  it('counts pick-one options', () => {
    expect(s.fields.end.counts).toEqual({ park: 2, none: 1 });
  });
  it('computes totals, spread and breakdowns', () => {
    expect(s.avg.total).toBeCloseTo((33 + 20 + 33) / 3);
    expect(s.maxTotal).toBe(33);
    expect(s.minTotal).toBe(20);
    expect(s.stdTotal).toBeCloseTo(Math.sqrt(((33 - 28.667) ** 2 * 2 + (20 - 28.667) ** 2) / 2), 2);
    expect(s.breakdowns).toBe(1);
  });
  it('averages two scouts watching the same robot in the same match instead of double counting', () => {
    const two = [rec({ match: 7, values: { t_hive: 4 } }), rec({ match: 7, values: { t_hive: 6 }, scout: 'Bob' })];
    const st = teamStats(100, two, F);
    expect(st.matches).toBe(1);
    expect(st.fields.t_hive.avg).toBe(5);
    expect(st.avg.total).toBe(10);
  });
  it('returns zeros for a team with no data', () => {
    const st = teamStats(999, rs, F);
    expect(st.matches).toBe(0);
    expect(st.avg.total).toBe(0);
    expect(st.maxTotal).toBe(0);
  });
});

describe('mergeRecords', () => {
  const a = rec({ id: 'A', updatedAt: 100 });
  const b = rec({ id: 'B', updatedAt: 100 });

  it('adds new records', () => {
    const r = mergeRecords([a], [b]);
    expect(r.added).toBe(1);
    expect(r.toWrite.map((x) => x.id)).toEqual(['B']);
  });
  it('skips exact re-imports (no duplicates)', () => {
    const r = mergeRecords([a, b], [a, b, a]);
    expect(r).toMatchObject({ added: 0, updated: 0, unchanged: 2, toWrite: [] });
  });
  it('newer version of the same UUID wins', () => {
    const newer = { ...a, updatedAt: 200, note: 'fixed' };
    const r = mergeRecords([a], [newer]);
    expect(r.updated).toBe(1);
    expect(r.toWrite[0].note).toBe('fixed');
  });
  it('older copy does not overwrite newer local data', () => {
    const local = { ...a, updatedAt: 300, note: 'latest' };
    const r = mergeRecords([local], [a]);
    expect(r.toWrite).toEqual([]);
    expect(r.unchanged).toBe(1);
  });
  it('dedupes within one incoming batch, keeping the newest', () => {
    const r = mergeRecords([], [{ ...b, updatedAt: 1 }, { ...b, updatedAt: 5, note: 'v5' }, { ...b, updatedAt: 3 }]);
    expect(r.added).toBe(1);
    expect(r.toWrite).toHaveLength(1);
    expect(r.toWrite[0].note).toBe('v5');
  });
  it('rejects junk', () => {
    const r = mergeRecords([], [null, 42, { id: 'x' }, { ...b, values: null }]);
    expect(r.invalid).toBe(4);
    expect(r.toWrite).toEqual([]);
  });
  it('fills defaults for old records missing tags/note', () => {
    const raw = { ...b, id: 'C' } as Partial<MatchRecord>;
    delete raw.tags;
    delete raw.note;
    const r = mergeRecords([], [raw]);
    expect(r.toWrite[0].tags).toEqual([]);
    expect(r.toWrite[0].note).toBe('');
  });
  it('extracts records from backup files or bare arrays', () => {
    expect(extractRecords({ records: [a] })).toEqual([a]);
    expect(extractRecords([a])).toEqual([a]);
    expect(extractRecords({ foo: 1 })).toBeNull();
  });
});

describe('csv', () => {
  it('escapes commas, quotes and newlines', () => {
    const csv = toCSV([rec({ id: 'Q', note: 'fast, "good"\nnice' })], [{ number: 100, name: 'Hive' }]);
    expect(csv).toContain('"fast, ""good""\nnice"');
    expect(csv.split('\r\n')[0]).toMatch(/^id,event,match,team,team_name/);
  });
  it('sheets CSV has BOM, readable headers and only finished matches', () => {
    const csv = toSheetsCSV([rec({ id: 'X' }), rec({ id: 'Y', done: false })], [{ number: 100, name: 'Ульй' }]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('Match,Team,Team name');
    expect(csv).toContain('Ульй');
    expect(csv.trim().split('\r\n')).toHaveLength(2);
  });
});
