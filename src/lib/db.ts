import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { OFFICIAL_TEAMS, type Team } from '../data/teams';
import type { MatchRecord } from './types';

interface ScoutDB extends DBSchema {
  records: { key: string; value: MatchRecord; indexes: { byMatch: number } };
  teams: { key: number; value: Team };
  kv: { key: string; value: unknown };
}

let dbp: Promise<IDBPDatabase<ScoutDB>> | null = null;

export function db() {
  if (!dbp) {
    dbp = openDB<ScoutDB>('biobuzz-scout', 1, {
      upgrade(d) {
        const r = d.createObjectStore('records', { keyPath: 'id' });
        r.createIndex('byMatch', 'match');
        const teams = d.createObjectStore('teams', { keyPath: 'number' });
        for (const t of OFFICIAL_TEAMS) teams.put(t);
        d.createObjectStore('kv');
      },
    });
  }
  return dbp;
}

// ─── key/value settings ────────────────────────────────────────────────────
export async function getKV<T>(key: string, fallback: T): Promise<T> {
  const v = await (await db()).get('kv', key);
  return v === undefined ? fallback : (v as T);
}
export async function setKV(key: string, value: unknown) {
  await (await db()).put('kv', value, key);
}

// ─── match records ─────────────────────────────────────────────────────────
export async function putRecord(r: MatchRecord) {
  await (await db()).put('records', r);
}
export async function getRecord(id: string) {
  return (await db()).get('records', id);
}
export async function allRecords() {
  const list = await (await db()).getAll('records');
  return list.sort((a, b) => a.match - b.match || a.createdAt - b.createdAt);
}
export async function deleteRecord(id: string) {
  await (await db()).delete('records', id);
}
export async function putRecords(list: MatchRecord[]) {
  const tx = (await db()).transaction('records', 'readwrite');
  await Promise.all([...list.map((r) => tx.store.put(r)), tx.done]);
}

// ─── teams ─────────────────────────────────────────────────────────────────
export async function allTeams() {
  return (await (await db()).getAll('teams')).sort((a, b) => a.number - b.number);
}
export async function putTeam(t: Team) {
  await (await db()).put('teams', t);
}
export async function deleteTeam(n: number) {
  await (await db()).delete('teams', n);
}
export async function restoreOfficialTeams() {
  const tx = (await db()).transaction('teams', 'readwrite');
  await tx.store.clear();
  await Promise.all([...OFFICIAL_TEAMS.map((t) => tx.store.put(t)), tx.done]);
}

// ─── device identity ───────────────────────────────────────────────────────
export function uuid(): string {
  const c: Crypto = globalThis.crypto;
  if (typeof c.randomUUID === 'function') return c.randomUUID();
  const b = c.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export async function deviceId() {
  let id = await getKV<string | null>('deviceId', null);
  if (!id) {
    id = uuid();
    await setKV('deviceId', id);
  }
  return id;
}
