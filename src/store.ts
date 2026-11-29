// All progress lives on this device (IndexedDB), with JSON export/import as backup.
import { get, set } from 'idb-keyval';
import { useSyncExternalStore } from 'react';
import type { Card } from 'ts-fsrs';
import { CFG } from './config';

export type Rating = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy
export type CardState = {
  card: Card;
  learnedDay: number; // day number the skill was first learned (or placed)
  goodDays: number[]; // days with an unaided correct answer
  missRun: number; // misses in a row
  lastRated?: number; // day number of the last scheduler update
  low?: boolean; // known from placement: low-priority review
  credited?: boolean; // pushed back once by a correct answer on a skill built on this one
  recent?: string[]; // recently used exercise ids, so reviews vary
};
export type Attempt = { t: number; skill: string; item: string; r: Rating; ms: number; k: 'warm' | 'lesson' | 'mixed' | 'quiz' | 'explain' };
export type Mistake = { t: number; skill: string; sec: string; item: string; given: string; why?: string };
export type Fluency = { n: number; right: number; ms: number };
export type ChallengeState = { id: string; start: number; tries: number; hints: number; notes: string; solved?: number; revealed?: boolean };
export type DayLog = { ms: number; done: boolean; right: number; total: number; learned: number };
export type ChapterLevel = 'solid' | 'assumed' | 'shaky' | 'start' | 'ahead';
export type Step =
  | { k: 'warm'; skill: string }
  | { k: 'concept'; id: string; why?: boolean }
  | { k: 'refresh'; skill: string; forSkill: string }
  | { k: 'lesson'; skill: string }
  | { k: 'mixed'; skill: string }
  | { k: 'quiz'; skill: string }
  | { k: 'explain'; sec: string }
  | { k: 'sprint' }
  | { k: 'wrap' };
export type Session = { day: number; steps: Step[]; at: number; startedAt: number; right: number; total: number; learned: string[]; waiting: number; quiz?: boolean; angles?: number };

export type AppState = {
  v: 1;
  placed: boolean;
  placement?: Record<string, ChapterLevel>; // key: bookSlug/chapterN
  cursor: string | null; // next new skill id
  cards: Record<string, CardState>; // skill id or "c:<sec>:<i>" for concept cards
  retakes: Record<string, number>; // failed attempts at a lesson
  lessons: Record<string, number>; // skill id -> day learned (includes skills with nothing auto-gradable)
  attempts: Attempt[];
  mistakes: Mistake[];
  days: Record<string, DayLog>;
  session?: Session;
  lastQuizDay: number;
  kenken?: { day: number; solved: boolean };
  fluency: Record<string, Fluency>; // per fact family
  sprints: { day: number; right: number; total: number }[];
  challenge?: ChallengeState; // this week's hard problem
  challengesDone: Record<string, 'solved' | 'seen'>;
  settings: { minutes: number; apiKey: string; ai: boolean; theme: 'system' | 'light' | 'dark' };
};

export const dayNum = (t = Date.now()) => { const d = new Date(t); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); };
export const dayKey = (n = dayNum()) => new Date(n * 86400000).toISOString().slice(0, 10);

const fresh = (): AppState => ({
  v: 1, placed: false, cursor: null, cards: {}, lessons: {}, retakes: {}, fluency: {}, sprints: [], challengesDone: {}, attempts: [], mistakes: [], days: {}, lastQuizDay: 0,
  settings: { minutes: CFG.sessionMinutes, apiKey: '', ai: false, theme: 'system' },
});

function revive(s: AppState): AppState {
  for (const c of Object.values(s.cards)) {
    c.card.due = new Date(c.card.due);
    if (c.card.last_review) c.card.last_review = new Date(c.card.last_review);
  }
  return { ...fresh(), ...s, settings: { ...fresh().settings, ...s.settings } };
}

let state: AppState = fresh();
let loaded = false;
const subs = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;

async function persist() {
  try { await set('state', state); } catch (e) { console.error('save failed', e); }
}

export async function loadState() {
  try {
    const s = await get<AppState>('state');
    if (s) state = revive(s);
    await navigator.storage?.persist?.();
  } catch (e) { console.error('load failed', e); }
  loaded = true;
  subs.forEach((f) => f());
}

export const getState = () => state;
export const isLoaded = () => loaded;

/** Apply a change and save. The updater may mutate the draft it is given. */
export function update(fn: (s: AppState) => void) {
  const draft = { ...state };
  fn(draft);
  state = draft;
  subs.forEach((f) => f());
  clearTimeout(timer);
  timer = setTimeout(persist, 150);
}

export function useStore(): AppState {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, getState);
}

export function exportBackup(): string {
  const { settings, ...rest } = state;
  return JSON.stringify({ ...rest, settings: { ...settings, apiKey: '' } });
}

export function importBackup(json: string) {
  const s = JSON.parse(json) as AppState;
  if (s.v !== 1 || typeof s.cards !== 'object') throw new Error('This is not a Daily Math backup file.');
  const key = state.settings.apiKey;
  state = revive(s);
  state.settings.apiKey = key;
  subs.forEach((f) => f());
  void persist();
}

export function resetAll() {
  state = fresh();
  subs.forEach((f) => f());
  void persist();
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => { void persist(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void persist(); });
}
