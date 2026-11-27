import type { Text } from './game';

export type Lang = 'en' | 'ru';
let lang: Lang = 'en';
export const getLang = () => lang;
export const setLangValue = (l: Lang) => {
  lang = l;
  document.documentElement.lang = l;
};

/** Pick the current language from a {en, ru} label. */
export const L = (t: Text) => t[lang] || t.en;

const DICT = {
  appName: { en: 'BIOBUZZ Scout', ru: 'BIOBUZZ Скаут' },
  welcome: { en: 'Welcome, scout!', ru: 'Привет, скаут!' },
  yourName: { en: 'What’s your name?', ru: 'Как тебя зовут?' },
  namePlaceholder: { en: 'Your first name', ru: 'Твоё имя' },
  whichRobot: { en: 'Which robot do you watch?', ru: 'За каким роботом следишь?' },
  whichRobotHint: {
    en: 'Your lead will tell you. You watch the same spot every match.',
    ru: 'Тебе скажет главный скаут. Ты следишь за этим местом каждый матч.',
  },
  start: { en: 'Start', ru: 'Начать' },
  R1: { en: 'Red 1', ru: 'Красный 1' },
  R2: { en: 'Red 2', ru: 'Красный 2' },
  B1: { en: 'Blue 1', ru: 'Синий 1' },
  B2: { en: 'Blue 2', ru: 'Синий 2' },
  hi: { en: 'Hi', ru: 'Привет' },
  watching: { en: 'You watch', ru: 'Ты следишь за' },
  change: { en: 'Change', ru: 'Изменить' },
  scoutNext: { en: 'Scout next match', ru: 'Скаутить след. матч' },
  continueMatch: { en: 'Finish match', ru: 'Закончить матч' },
  notFinished: { en: 'not finished', ru: 'не закончен' },
  savedOnPhone: { en: 'Matches saved on this phone:', ru: 'Матчей сохранено на телефоне:' },
  myData: { en: 'My data & export', ru: 'Мои данные и экспорт' },
  settings: { en: 'Settings', ru: 'Настройки' },
  offlineReady: { en: 'Works offline ✓', ru: 'Работает офлайн ✓' },
  offlineNotYet: { en: 'Getting ready for offline…', ru: 'Готовлюсь к офлайну…' },
  matchNumber: { en: 'Which match?', ru: 'Какой матч?' },
  matchNumberHint: { en: 'Look at the big screen.', ru: 'Посмотри на большой экран.' },
  next: { en: 'Next', ru: 'Далее' },
  back: { en: 'Back', ru: 'Назад' },
  whichTeam: { en: 'Which team is', ru: 'Какая команда —' },
  searchTeam: { en: 'Type team number or name', ru: 'Номер или название команды' },
  noTeamFound: { en: 'No team found. Check the number on the robot.', ru: 'Команда не найдена. Проверь номер на роботе.' },
  addTeamAnyway: { en: 'Use team', ru: 'Взять команду' },
  match: { en: 'Match', ru: 'Матч' },
  team: { en: 'Team', ru: 'Команда' },
  us: { en: 'US', ru: 'МЫ' },
  auto: { en: 'Auto', ru: 'Автоном' },
  teleop: { en: 'Teleop', ru: 'Телеоп' },
  endgame: { en: 'Endgame', ru: 'Эндгейм' },
  notes: { en: 'Quick notes', ru: 'Заметки' },
  autoHint: { en: 'First 30 seconds — the robot drives itself.', ru: 'Первые 30 секунд — робот едет сам.' },
  teleopHint: { en: 'Drivers control the robot. Tap + every time it scores.', ru: 'Пилоты управляют. Жми + каждый раз, когда робот забивает.' },
  endgameHint: { en: 'Last 30 seconds and the final position.', ru: 'Последние 30 секунд и где робот в конце.' },
  notesHint: { en: 'Tap anything that’s true. Typing is optional.', ru: 'Нажми всё, что подходит. Писать не обязательно.' },
  notePlaceholder: { en: 'Anything else? (optional)', ru: 'Что-то ещё? (не обязательно)' },
  yes: { en: 'Yes', ru: 'Да' },
  no: { en: 'No', ru: 'Нет' },
  finish: { en: 'Save match', ru: 'Сохранить матч' },
  saved: { en: 'Saved ✓', ru: 'Сохранено ✓' },
  savedHint: { en: 'Great job! It’s safe on this phone.', ru: 'Отлично! Данные сохранены на телефоне.' },
  scoutMatch: { en: 'Scout match', ru: 'Скаутить матч' },
  home: { en: 'Home', ru: 'Домой' },
  editThis: { en: 'Fix this match', ru: 'Исправить этот матч' },
  exit: { en: 'Exit', ru: 'Выйти' },
  saveError: {
    en: 'Could not save! Don’t close the app — show your lead.',
    ru: 'Не удалось сохранить! Не закрывай приложение — покажи главному скауту.',
  },
  points: { en: 'pts', ru: 'очк.' },
  total: { en: 'Total', ru: 'Всего' },
  undo: { en: 'Undo', ru: 'Отменить' },
  alreadyScouted: {
    en: 'You already scouted this team in this match. Tap to fix it instead.',
    ru: 'Ты уже скаутил эту команду в этом матче. Нажми, чтобы исправить.',
  },
  // data screen
  dataTitle: { en: 'My data', ru: 'Мои данные' },
  exportJson: { en: 'Backup (JSON)', ru: 'Резервная копия (JSON)' },
  exportCsv: { en: 'Export CSV', ru: 'Экспорт CSV' },
  exportSheets: { en: 'Export to Google Sheets-friendly CSV', ru: 'CSV для Google Таблиц' },
  importJson: { en: 'Import JSON backup', ru: 'Импорт JSON' },
  imported: { en: 'Imported', ru: 'Импортировано' },
  new: { en: 'new', ru: 'новых' },
  updated: { en: 'updated', ru: 'обновлено' },
  same: { en: 'already had', ru: 'уже были' },
  importFailed: { en: 'That file isn’t a scouting backup.', ru: 'Этот файл не резервная копия.' },
  noMatchesYet: { en: 'No matches yet.', ru: 'Пока нет матчей.' },
  delete: { en: 'Delete', ru: 'Удалить' },
  confirmDelete: { en: 'Delete this match forever? This cannot be undone.', ru: 'Удалить этот матч навсегда? Это нельзя отменить.' },
  draft: { en: 'unfinished', ru: 'не закончен' },
  // settings
  language: { en: 'Language', ru: 'Язык' },
  teams: { en: 'Teams', ru: 'Команды' },
  addTeam: { en: 'Add team', ru: 'Добавить команду' },
  number: { en: 'Number', ru: 'Номер' },
  name: { en: 'Name', ru: 'Название' },
  remove: { en: 'Remove', ru: 'Убрать' },
  removed: { en: 'Removed', ru: 'Убрано' },
  restoreTeams: { en: 'Restore official 48-team list', ru: 'Вернуть официальный список (48)' },
  confirmRestore: {
    en: 'Replace the team list with the official 48 teams? Your scouting data is kept.',
    ru: 'Заменить список официальными 48 командами? Данные скаутинга сохранятся.',
  },
  teamExists: { en: 'That team number is already in the list.', ru: 'Команда с таким номером уже есть.' },
  storageWarn: {
    en: 'Tip: add this app to your home screen so the phone never deletes its data.',
    ru: 'Совет: добавь приложение на главный экран, чтобы телефон не стёр данные.',
  },
  version: { en: 'Version', ru: 'Версия' },
} satisfies Record<string, Text>;

export type Key = keyof typeof DICT;
export const t = (k: Key) => DICT[k][lang];
