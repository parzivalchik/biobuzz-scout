// ═══════════════════════════════════════════════════════════════════════════
//  BIOBUZZ 2026–27 — ALL SCORING FIELDS LIVE IN THIS ONE FILE.
//  Change labels, help text, points or add/remove fields here; the scouting
//  wizard, stats, tables and CSV export all read from this list automatically.
//
//  TODO(lead scout): replace every placeholder below with the real values from
//  Competition Manual section 10.5 (Scoring). Search this file for "TODO".
//
//  Rules for editing:
//   • `id` is stored in saved data. Don't rename an id once scouts have saved
//     matches with it (add a new field instead) or old data won't line up.
//   • `period` decides which wizard screen the field appears on.
//   • `type`:  'counter' → big + / − buttons      (points = per unit)
//              'yesno'   → two big Yes / No tiles (points = if Yes)
//              'pick'    → one big tile per option (points per option)
//   • `points` is optional. Leave it out if you only want to count things.
// ═══════════════════════════════════════════════════════════════════════════

export type Period = 'auto' | 'teleop' | 'endgame';
export interface Text {
  en: string;
  ru: string;
}

interface Base {
  id: string;
  label: Text;
  /** One short sentence for a brand-new scout. Shown when they tap (?). */
  help: Text;
  period: Period;
}
export interface CounterField extends Base {
  type: 'counter';
  points?: number;
}
export interface YesNoField extends Base {
  type: 'yesno';
  points?: number;
}
export interface PickOption {
  id: string;
  label: Text;
  points?: number;
}
export interface PickField extends Base {
  type: 'pick';
  options: PickOption[];
}
export type Field = CounterField | YesNoField | PickField;

export const GAME = {
  name: 'BIOBUZZ',
  season: 2026,
  eventCode: 'KZALQ2',
  eventName: 'Almaty Palantyr FIRST Regional',
};

export const FIELDS: Field[] = [
  // ─── AUTONOMOUS (first 30 s, robots drive themselves) ───────────────────
  {
    id: 'auto_leave',
    period: 'auto',
    type: 'yesno',
    points: 3, // TODO: real points for leaving the start area / "mobility" (10.5)
    label: { en: 'Left the start area', ru: 'Выехал из зоны старта' },
    help: {
      en: 'Yes if the robot drove out of its starting spot by itself.',
      ru: 'Да, если робот сам выехал со стартовой позиции.',
    },
  },
  {
    id: 'auto_pollen_hive',
    period: 'auto',
    type: 'counter',
    points: 6, // TODO: real auto points per pollen in the hive (10.5)
    label: { en: 'Pollen → hive', ru: 'Пыльца → улей' },
    help: {
      en: 'Count every pollen this robot puts in the hive during auto.',
      ru: 'Считай каждую пыльцу, которую робот положил в улей в автономе.',
    },
  },
  {
    id: 'auto_nectar_hive',
    period: 'auto',
    type: 'counter',
    points: 6, // TODO: real auto points per nectar in the hive (10.5)
    label: { en: 'Nectar → hive', ru: 'Нектар → улей' },
    help: {
      en: 'Count every nectar this robot puts in the hive during auto.',
      ru: 'Считай каждый нектар, который робот положил в улей в автономе.',
    },
  },
  {
    id: 'auto_flower',
    period: 'auto',
    type: 'counter',
    points: 4, // TODO: real auto points per game piece on a flower (10.5). Split into pollen/nectar if they score differently.
    label: { en: 'Scored on flowers', ru: 'Забил на цветы' },
    help: {
      en: 'Count every pollen or nectar this robot puts on a flower during auto.',
      ru: 'Считай каждую пыльцу или нектар на цветке в автономе.',
    },
  },

  // ─── TELEOP (drivers control the robot) ─────────────────────────────────
  {
    id: 'tele_pollen_hive',
    period: 'teleop',
    type: 'counter',
    points: 3, // TODO: real teleop points per pollen in the hive (10.5)
    label: { en: 'Pollen → hive', ru: 'Пыльца → улей' },
    help: {
      en: 'Count every pollen this robot puts in the hive.',
      ru: 'Считай каждую пыльцу, которую робот положил в улей.',
    },
  },
  {
    id: 'tele_nectar_hive',
    period: 'teleop',
    type: 'counter',
    points: 3, // TODO: real teleop points per nectar in the hive (10.5)
    label: { en: 'Nectar → hive', ru: 'Нектар → улей' },
    help: {
      en: 'Count every nectar this robot puts in the hive.',
      ru: 'Считай каждый нектар, который робот положил в улей.',
    },
  },
  {
    id: 'tele_pollen_flower',
    period: 'teleop',
    type: 'counter',
    points: 2, // TODO: real teleop points per pollen on a flower (10.5)
    label: { en: 'Pollen → flower', ru: 'Пыльца → цветок' },
    help: {
      en: 'Count every pollen this robot puts on a flower.',
      ru: 'Считай каждую пыльцу, которую робот положил на цветок.',
    },
  },
  {
    id: 'tele_nectar_flower',
    period: 'teleop',
    type: 'counter',
    points: 2, // TODO: real teleop points per nectar on a flower (10.5)
    label: { en: 'Nectar → flower', ru: 'Нектар → цветок' },
    help: {
      en: 'Count every nectar this robot puts on a flower.',
      ru: 'Считай каждый нектар, который робот положил на цветок.',
    },
  },
  {
    id: 'tele_missed',
    period: 'teleop',
    type: 'counter',
    // no points — just tracks accuracy
    label: { en: 'Missed shots / drops', ru: 'Промахи / уронил' },
    help: {
      en: 'Count every time the robot tries to score and misses or drops it.',
      ru: 'Считай каждый раз, когда робот пытался забить, но промахнулся или уронил.',
    },
  },

  // ─── ENDGAME (last 30 s) ────────────────────────────────────────────────
  {
    id: 'end_position',
    period: 'endgame',
    type: 'pick',
    // TODO: replace with the real endgame options and points from 10.5 (park / hang / return to hive …)
    options: [
      { id: 'none', label: { en: 'Nothing', ru: 'Ничего' }, points: 0 },
      { id: 'partial', label: { en: 'Parked partly', ru: 'Частично припарковался' }, points: 5 },
      { id: 'full', label: { en: 'Parked fully', ru: 'Полностью припарковался' }, points: 10 },
      { id: 'high', label: { en: 'Climbed / high', ru: 'Поднялся / высоко' }, points: 20 },
    ],
    label: { en: 'Where did it end?', ru: 'Где закончил?' },
    help: {
      en: 'Where the robot is when the match ends. Tap the one that fits.',
      ru: 'Где робот, когда матч закончился. Выбери подходящее.',
    },
  },
  {
    id: 'end_bonus',
    period: 'endgame',
    type: 'yesno',
    points: 0, // TODO: is there an endgame bonus task in BIOBUZZ? Set points or delete this field.
    label: { en: 'Did the endgame task', ru: 'Выполнил задание эндгейма' },
    help: {
      en: 'Yes if the robot finished the special end-of-match task.',
      ru: 'Да, если робот выполнил особое задание в конце матча.',
    },
  },
];

/** Tap-to-add tags on the Quick notes screen. `died` is used for "times broke down". */
export const NOTE_TAGS: { id: string; label: Text; bad?: boolean }[] = [
  { id: 'fast', label: { en: 'Fast', ru: 'Быстрый' } },
  { id: 'slow', label: { en: 'Slow', ru: 'Медленный' }, bad: true },
  { id: 'good_driver', label: { en: 'Good driver', ru: 'Хороший пилот' } },
  { id: 'missed_lot', label: { en: 'Missed a lot', ru: 'Много промахов' }, bad: true },
  { id: 'defense', label: { en: 'Played defense', ru: 'Играл в защите' } },
  { id: 'died', label: { en: 'Robot stopped / died', ru: 'Робот встал / умер' }, bad: true },
  { id: 'penalties', label: { en: 'Got penalties', ru: 'Получил штрафы' }, bad: true },
  { id: 'no_show', label: { en: 'Robot didn’t play', ru: 'Робот не играл' }, bad: true },
];

export const PERIODS: Period[] = ['auto', 'teleop', 'endgame'];

export const fieldsFor = (p: Period) => FIELDS.filter((f) => f.period === p);

/** Value a brand-new match starts with for each field. */
export function defaultValue(f: Field): number | boolean | string {
  if (f.type === 'counter') return 0;
  if (f.type === 'yesno') return false;
  return f.options[0].id;
}

/** Points one field earned, from its saved value. */
export function fieldPoints(f: Field, v: unknown): number {
  if (f.type === 'counter') return (Number(v) || 0) * (f.points ?? 0);
  if (f.type === 'yesno') return v === true ? f.points ?? 0 : 0;
  return f.options.find((o) => o.id === v)?.points ?? 0;
}
