import type { MatchRecord } from './types';

export interface MergeResult {
  /** records that must be written (new or newer than what we have) */
  toWrite: MatchRecord[];
  added: number;
  updated: number;
  unchanged: number;
  invalid: number;
}

/** Light shape check so a random JSON file can't corrupt the database. */
export function isRecord(x: unknown): x is MatchRecord {
  const r = x as MatchRecord;
  return (
    !!r &&
    typeof r === 'object' &&
    typeof r.id === 'string' &&
    r.id.length > 0 &&
    typeof r.match === 'number' &&
    typeof r.team === 'number' &&
    typeof r.updatedAt === 'number' &&
    typeof r.values === 'object' &&
    r.values !== null
  );
}

/**
 * Merge incoming records into what we already have, keyed by UUID.
 * Same id → the one with the later `updatedAt` wins (a scout who fixed a typo
 * after sending overrides the old copy). Never creates duplicates.
 */
export function mergeRecords(existing: MatchRecord[], incoming: unknown[]): MergeResult {
  const have = new Map(existing.map((r) => [r.id, r]));
  const out = new Map<string, MatchRecord>();
  const seen = new Set<string>();
  let added = 0,
    updated = 0,
    unchanged = 0,
    invalid = 0;

  for (const raw of incoming) {
    if (!isRecord(raw)) {
      invalid++;
      continue;
    }
    const inc = { tags: [], note: '', done: true, step: 0, ...(raw as Partial<MatchRecord>), kind: 'match' } as MatchRecord;
    const firstTime = !seen.has(inc.id);
    seen.add(inc.id);
    const pending = out.get(inc.id);
    const current = pending ?? have.get(inc.id);
    if (!current) {
      out.set(inc.id, inc);
      added++;
    } else if (inc.updatedAt > current.updatedAt) {
      // keep the lead's local "sentAt" marker if any
      out.set(inc.id, { ...inc, sentAt: current.sentAt ?? inc.sentAt });
      if (!pending && firstTime) updated++;
      else if (!pending) {
        // an earlier copy in this batch was "unchanged"; this one is newer after all
        unchanged--;
        updated++;
      }
    } else if (firstTime) {
      unchanged++;
    }
  }
  return { toWrite: [...out.values()], added, updated, unchanged, invalid };
}

/** Pull records out of whatever the user imported: our backup format or a bare array. */
export function extractRecords(json: unknown): unknown[] | null {
  if (Array.isArray(json)) return json;
  if (json && typeof json === 'object' && Array.isArray((json as { records?: unknown }).records)) {
    return (json as { records: unknown[] }).records;
  }
  return null;
}
