import { useEffect, useRef, useState } from 'preact/hooks';
import { NOTE_TAGS, PERIODS, fieldsFor, type Period } from '../game';
import { L, t } from '../i18n';
import { getRecord, putRecord, setKV } from '../lib/db';
import { buzz } from '../lib/share';
import type { MatchRecord, Value } from '../lib/types';
import { go, useApp } from '../state';
import { Counter, Pick, Screen, StationBadge, YesNo } from '../components/ui';

const STEPS = [...PERIODS, 'notes'] as const;
type Step = (typeof STEPS)[number];
const HINT: Record<Step, Parameters<typeof t>[0]> = {
  auto: 'autoHint',
  teleop: 'teleopHint',
  endgame: 'endgameHint',
  notes: 'notesHint',
};

export function Wizard({ id }: { id: string }) {
  const { teamName, toast } = useApp();
  const [rec, setRec] = useState<MatchRecord | null>(null);
  const ref = useRef<MatchRecord | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    getRecord(id).then((r) => {
      if (!r) return setMissing(true);
      ref.current = r;
      setRec(r);
    });
  }, [id]);

  /** Every change goes straight to IndexedDB. */
  const save = (patch: Partial<MatchRecord>) => {
    if (!ref.current) return;
    const next = { ...ref.current, ...patch, updatedAt: Date.now() };
    ref.current = next;
    setRec(next);
    putRecord(next).catch(() => toast({ msg: t('saveError'), bad: true }));
  };
  const setValue = (fid: string, v: Value) => save({ values: { ...ref.current!.values, [fid]: v } });

  if (missing) {
    go('');
    return null;
  }
  if (!rec) return <div class="loading">…</div>;

  const stepIdx = Math.min(rec.step, STEPS.length - 1);
  const step = STEPS[stepIdx];
  const last = stepIdx === STEPS.length - 1;

  const next = async () => {
    buzz(15);
    if (!last) {
      save({ step: stepIdx + 1 });
      window.scrollTo(0, 0);
      return;
    }
    save({ done: true });
    try {
      await putRecord(ref.current!);
      await setKV('nextMatch', ref.current!.match + 1);
      go('done/' + rec.id);
    } catch {
      toast({ msg: t('saveError'), bad: true });
    }
  };
  const back = () => {
    if (stepIdx === 0) go('');
    else {
      save({ step: stepIdx - 1 });
      window.scrollTo(0, 0);
    }
  };

  return (
    <Screen class="wizard">
      <header class="wiz-head">
        <div class="wiz-match">
          <span>
            {t('match')} <b>{rec.match}</b>
          </span>
          <StationBadge s={rec.station} />
          <button type="button" class="link exit" onClick={() => go('')}>
            {t('exit')} ✕
          </button>
        </div>
        <div class="wiz-team">
          <b>{rec.team}</b> {teamName(rec.team)}
        </div>
        <div class="progress" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={stepIdx + 1}>
          {STEPS.map((s, i) => (
            <div key={s} class={'seg' + (i < stepIdx ? ' done' : i === stepIdx ? ' now' : '')}>
              <span>{t(s)}</span>
            </div>
          ))}
        </div>
      </header>

      <h2 class={'period-title ' + step}>{step === 'notes' ? t('notes') : t(step)}</h2>
      <p class="hint">{t(HINT[step])}</p>

      {step !== 'notes' &&
        fieldsFor(step as Period).map((f) => {
          const v = rec.values[f.id];
          if (f.type === 'counter')
            return <Counter key={f.id} f={f} value={Number(v) || 0} onChange={(x) => setValue(f.id, x)} />;
          if (f.type === 'yesno') return <YesNo key={f.id} f={f} value={v === true} onChange={(x) => setValue(f.id, x)} />;
          return <Pick key={f.id} f={f} value={String(v)} onChange={(x) => setValue(f.id, x)} />;
        })}

      {step === 'notes' && (
        <>
          <div class="chips">
            {NOTE_TAGS.map((tg) => {
              const on = rec.tags.includes(tg.id);
              return (
                <button
                  type="button"
                  key={tg.id}
                  class={'chip' + (on ? ' on' : '') + (tg.bad ? ' bad' : '')}
                  aria-pressed={on}
                  onClick={() => {
                    buzz();
                    save({ tags: on ? rec.tags.filter((x) => x !== tg.id) : [...rec.tags, tg.id] });
                  }}
                >
                  {on ? '✓ ' : ''}
                  {L(tg.label)}
                </button>
              );
            })}
          </div>
          <textarea
            class="note"
            rows={3}
            placeholder={t('notePlaceholder')}
            value={rec.note}
            onInput={(e) => save({ note: (e.target as HTMLTextAreaElement).value })}
          />
        </>
      )}

      <div class="bottom wiz-bottom">
        <button type="button" class="link" onClick={back}>
          ‹ {stepIdx === 0 ? t('exit') : t('back')}
        </button>
        <button type="button" class={'primary' + (last ? ' finish' : '')} onClick={next}>
          {last ? t('finish') + ' ✓' : `${t('next')}: ${t(STEPS[stepIdx + 1])} →`}
        </button>
      </div>
    </Screen>
  );
}
