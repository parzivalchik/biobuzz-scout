import { FIELDS, NOTE_TAGS, GAME } from '../game';
import type { Team } from '../data/teams';
import { recordPoints } from './stats';
import type { MatchRecord } from './types';

const cell = (v: unknown) => {
  const s = v === undefined || v === null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const row = (xs: unknown[]) => xs.map(cell).join(',');

const pad = (n: number) => String(n).padStart(2, '0');
/** "2026-11-28 14:05:09" in the phone's local time — Sheets reads this as a date. */
export const localTime = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const fmt = (v: unknown) => (v === true ? 1 : v === false ? 0 : v);

/** Raw CSV: column names are field ids. Good for scripts. */
export function toCSV(records: MatchRecord[], teams: Team[]): string {
  const names = new Map(teams.map((t) => [t.number, t.name]));
  const head = [
    'id', 'event', 'match', 'team', 'team_name', 'station', 'scout', 'created', 'updated', 'done',
    ...FIELDS.map((f) => f.id),
    'pts_auto', 'pts_teleop', 'pts_endgame', 'pts_total', 'tags', 'note',
  ];
  const lines = [row(head)];
  for (const r of records) {
    const p = recordPoints(r);
    lines.push(
      row([
        r.id, r.event, r.match, r.team, names.get(r.team) ?? '', r.station, r.scout,
        new Date(r.createdAt).toISOString(), new Date(r.updatedAt).toISOString(), r.done ? 1 : 0,
        ...FIELDS.map((f) => fmt(r.values[f.id])),
        p.auto, p.teleop, p.endgame, p.total, r.tags.join(';'), r.note,
      ]),
    );
  }
  return lines.join('\r\n') + '\r\n';
}

/**
 * Google-Sheets-friendly CSV: readable English headers, Yes/No words, tag names,
 * local date-times, only finished matches, UTF-8 BOM so Cyrillic names survive.
 */
export function toSheetsCSV(records: MatchRecord[], teams: Team[]): string {
  const names = new Map(teams.map((t) => [t.number, t.name]));
  const tagName = new Map(NOTE_TAGS.map((t) => [t.id, t.label.en]));
  const periodName = { auto: 'Auto', teleop: 'Teleop', endgame: 'Endgame' };
  const head = [
    'Match', 'Team', 'Team name', 'Station', 'Scout', 'Time',
    ...FIELDS.map((f) => `${periodName[f.period]}: ${f.label.en}`),
    'Auto pts', 'Teleop pts', 'Endgame pts', 'Total pts', 'Robot died', 'Tags', 'Notes', 'Event', 'Record ID',
  ];
  const lines = [row(head)];
  for (const r of records.filter((x) => x.done)) {
    const p = recordPoints(r);
    lines.push(
      row([
        r.match, r.team, names.get(r.team) ?? '', r.station, r.scout, localTime(r.updatedAt),
        ...FIELDS.map((f) => {
          const v = r.values[f.id];
          if (f.type === 'yesno') return v === true ? 'Yes' : 'No';
          if (f.type === 'pick') return f.options.find((o) => o.id === v)?.label.en ?? v;
          return v ?? 0;
        }),
        p.auto, p.teleop, p.endgame, p.total, r.tags.includes('died') ? 'Yes' : 'No',
        r.tags.map((x) => tagName.get(x) ?? x).join(', '), r.note, r.event || GAME.eventCode, r.id,
      ]),
    );
  }
  return '﻿' + lines.join('\r\n') + '\r\n';
}
