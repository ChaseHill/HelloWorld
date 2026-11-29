// Learning engine: automatic ratings, FSRS scheduling, mastery, pacing and session planning.
import { createEmptyCard, fsrs, generatorParameters, State, type Card, type Grade } from 'ts-fsrs';
import { CFG } from './config';
import { cat, type FlatSkill } from './content';
import { dayKey, dayNum, getState, update, type AppState, type Attempt, type CardState, type ChapterLevel, type Rating, type Session, type Step } from './store';

const f = fsrs(generatorParameters({ request_retention: CFG.targetRetention, enable_fuzz: true, enable_short_term: false }));
const DAY = 86400000;

export type Mastery = 'New' | 'Learning' | 'Familiar' | 'Mastered';
export function mastery(c: CardState | undefined, learned = false): Mastery {
  if (!c) return learned ? 'Learning' : 'New';
  const days = [...new Set(c.goodDays)];
  if (days.length >= CFG.masterMinDays && Math.max(...days) - c.learnedDay >= CFG.masterGapDays) return 'Mastered';
  if (c.low || days.some((d) => d > c.learnedDay)) return 'Familiar';
  return 'Learning';
}

/** Rating from what happened, never from self-grading. */
export function ratingFor(correctFirstTry: boolean, usedHelp: boolean, ms: number): Rating {
  if (!correctFirstTry) return 1;
  if (usedHelp) return 2;
  return ms <= CFG.quickSeconds * 1000 ? 4 : 3;
}

export function retrievability(c: CardState, now = Date.now()): number {
  return c.card.state === State.New ? 0 : f.get_retrievability(c.card, new Date(now), false);
}

export function memoryStrength(s: AppState, now = Date.now()): number | null {
  const cs = Object.values(s.cards);
  if (!cs.length) return null;
  return cs.reduce((a, c) => a + retrievability(c, now), 0) / cs.length;
}

export function accuracy(s: AppState, n = CFG.accWindow): number | null {
  const a = s.attempts.filter((x) => x.k !== 'explain').slice(-n);
  if (a.length < 8) return null;
  return a.filter((x) => x.r >= 2).length / a.length;
}

export const dueCards = (s: AppState, now = Date.now()) => {
  const end = (dayNum(now) + 1) * DAY + new Date(now).getTimezoneOffset() * 60000;
  return Object.entries(s.cards).filter(([, c]) => +c.card.due < end).sort((a, b) => +a[1].card.due - +b[1].card.due);
};

/**
 * Record an attempt. Logs it, updates the miss streak and mistakes list, and updates the
 * scheduler at most once per skill per day. Returns the days until the skill comes back.
 */
export function record(skill: string, item: string, r: Rating, ms: number, k: Attempt['k'], given = '', schedule = true): number | null {
  let interval: number | null = null;
  const now = Date.now(), today = dayNum(now);
  update((s) => {
    s.attempts = [...s.attempts, { t: now, skill, item, r, ms, k }].slice(-4000);
    const d = { ...(s.days[dayKey()] ?? { ms: 0, done: false, right: 0, total: 0, learned: 0 }) };
    d.total++; if (r >= 2) d.right++;
    s.days = { ...s.days, [dayKey()]: d };
    if (s.session) s.session = { ...s.session, total: s.session.total + 1, right: s.session.right + (r >= 2 ? 1 : 0) };
    if (r === 1 && !skill.startsWith('c:')) s.mistakes = [{ t: now, skill, sec: skill.split('.')[0], item, given }, ...s.mistakes].slice(0, 100);
    const prev = s.cards[skill];
    if (!schedule && !prev) return;
    const c: CardState = prev ? { ...prev } : { card: createEmptyCard(new Date(now)), learnedDay: today, goodDays: [], missRun: 0 };
    c.missRun = r === 1 ? c.missRun + 1 : 0;
    if (r >= 3 && !c.goodDays.includes(today)) c.goodDays = [...c.goodDays, today].slice(-6);
    c.recent = [item, ...(c.recent ?? [])].slice(0, 8);
    if (schedule && c.lastRated !== today) {
      c.card = f.next(c.card, new Date(now), r as Grade).card;
      c.lastRated = today;
      c.credited = false;
      if (r === 1) c.low = false; // a miss on a "known" skill makes it a normal review
    } else if (r === 1 && c.lastRated === today && c.card.state === State.Review) {
      // a later miss the same day still counts: every miss strengthens review
      c.card = f.next(c.card, new Date(now), 1).card;
    }
    interval = Math.max(0, Math.round((+c.card.due - now) / DAY));
    s.cards = { ...s.cards, [skill]: c };
    if (schedule && r >= 3 && !skill.startsWith('c:')) creditPrerequisites(s, skill, now);
  });
  return interval;
}

/**
 * An unaided correct answer also exercises what the skill is built on. Prerequisites that are
 * about to come due are pushed back, once, until they are next reviewed for real.
 * Only true dependencies count: the book's Be Prepared links and the section's keystone skill.
 */
function creditPrerequisites(s: AppState, skill: string, now: number) {
  const sk = cat().byId.get(skill);
  if (!sk) return;
  const today = dayNum(now);
  const targets = [...(sk.sec.pre ?? []), ...(sk.sec.key && sk.sec.key !== skill ? [sk.sec.key] : [])];
  for (const id of new Set(targets)) {
    const t = s.cards[id];
    if (!t || t.credited || t.lastRated === today || t.card.state !== State.Review) continue;
    if (+t.card.due > now + CFG.creditWindowDays * DAY) continue;
    const push = Math.max(2, Math.min(CFG.creditMaxDays, Math.round(t.card.scheduled_days * 0.5)));
    s.cards = { ...s.cards, [id]: { ...t, credited: true, card: { ...t.card, due: new Date(Math.max(+t.card.due, now) + push * DAY) } } };
  }
}

export function setMistakeWhy(item: string, why: string) {
  update((s) => {
    const i = s.mistakes.findIndex((m) => m.item === item);
    if (i >= 0) s.mistakes = s.mistakes.map((m, j) => (j === i ? { ...m, why } : m));
  });
}

export function recordSprint(results: { fam: string; ok: boolean; ms: number }[]) {
  if (!results.length) return;
  update((s) => {
    const fl = { ...s.fluency };
    for (const r of results) {
      const f0 = fl[r.fam] ?? { n: 0, right: 0, ms: 0 };
      // running averages that favour recent sprints
      const n = Math.min(f0.n + 1, 30);
      fl[r.fam] = { n, right: f0.right + ((r.ok ? 1 : 0) - f0.right) / n, ms: f0.ms + (Math.min(r.ms, 15000) - f0.ms) / n };
    }
    s.fluency = fl;
    s.sprints = [...s.sprints, { day: dayNum(), right: results.filter((r) => r.ok).length, total: results.length }].slice(-60);
  });
}

/** A "why" question from the skill's section, for a second angle on a skill that is already well known. */
export function angleCheck(s: AppState, skill: string): string | null {
  const sk = cat().byId.get(skill), c = s.cards[skill];
  if (!sk || !c || !sk.sec.kc || (s.session?.angles ?? 0) >= CFG.angleChecksPerSession) return null;
  const m = mastery(c);
  if (m !== 'Familiar' && m !== 'Mastered') return null;
  const today = dayNum();
  const ids = Array.from({ length: sk.sec.kc }, (_, i) => `c:${sk.sec.id}:k${i}`).filter((id) => s.cards[id]?.lastRated !== today);
  if (!ids.length) return null;
  ids.sort((a, b) => (s.cards[a]?.lastRated ?? 0) - (s.cards[b]?.lastRated ?? 0));
  return ids[0];
}
export function countAngle() { update((s) => { if (s.session) s.session = { ...s.session, angles: (s.session.angles ?? 0) + 1 }; }); }

/** Scheduler-only update, used once at the end of a lesson with the aggregate result. */
export function schedule(skill: string, r: Rating): number {
  const now = Date.now(), today = dayNum(now);
  let interval = 0;
  update((s) => {
    const prev = s.cards[skill];
    const c: CardState = prev ? { ...prev } : { card: createEmptyCard(new Date(now)), learnedDay: today, goodDays: [], missRun: 0 };
    c.card = f.next(c.card, new Date(now), r as Grade).card;
    c.lastRated = today;
    if (r >= 3 && !c.goodDays.includes(today)) c.goodDays = [...c.goodDays, today].slice(-6);
    interval = Math.max(0, Math.round((+c.card.due - now) / DAY));
    s.cards = { ...s.cards, [skill]: c };
  });
  return interval;
}

export function clearMissRun(skill: string) {
  update((s) => { const c = s.cards[skill]; if (c) s.cards = { ...s.cards, [skill]: { ...c, missRun: 0 } }; });
}

export function addTime(ms: number) {
  update((s) => {
    const d = { ...(s.days[dayKey()] ?? { ms: 0, done: false, right: 0, total: 0, learned: 0 }) };
    d.ms += ms;
    s.days = { ...s.days, [dayKey()]: d };
  });
}

/** Skills known from placement go into review at low priority, spread over the coming weeks. */
function placedCard(now: number, i: number, total: number): CardState {
  const base = createEmptyCard(new Date(now)) as Card;
  const inDays = 2 + Math.floor((i / Math.max(1, total)) * 40) + Math.floor(Math.random() * 4);
  return {
    card: { ...base, state: State.Review, stability: 25, difficulty: 5, reps: 1, scheduled_days: inDays, due: new Date(now + inDays * DAY), last_review: new Date(now) },
    learnedDay: dayNum(now), goodDays: [], missRun: 0, low: true,
  };
}

export function applyPlacement(levels: Record<string, ChapterLevel>, startKey: string | null) {
  const c = cat(), now = Date.now();
  update((s) => {
    const cards = { ...s.cards };
    const known = c.skills.filter((sk) => (levels[sk.chKey] === 'solid' || levels[sk.chKey] === 'assumed') && sk.n > 0);
    known.forEach((sk, i) => { if (!cards[sk.id]) cards[sk.id] = placedCard(now, i, known.length); });
    s.cards = cards;
    s.placement = levels;
    s.placed = true;
    const start = startKey ? c.skills.find((sk) => sk.chKey === startKey) : c.skills[0];
    s.cursor = (start ?? c.skills[0]).id;
  });
}

const isKnown = (s: AppState, sk: FlatSkill) => !!s.cards[sk.id] || s.lessons[sk.id] !== undefined;

export function nextNewSkills(s: AppState, count: number): FlatSkill[] {
  const c = cat();
  const from = s.cursor ? (c.byId.get(s.cursor)?.order ?? 0) : 0;
  const out: FlatSkill[] = [];
  for (let i = from; i < c.skills.length && out.length < count; i++) if (!isKnown(s, c.skills[i])) out.push(c.skills[i]);
  if (out.length < count) for (let i = 0; i < from && out.length < count; i++) if (!isKnown(s, c.skills[i])) out.push(c.skills[i]);
  return out;
}

/** The earlier skill to refresh after repeated misses: a Be Prepared link if there is one, else the previous skill. */
export function prerequisite(skillId: string): FlatSkill | undefined {
  const c = cat(), sk = c.byId.get(skillId);
  if (!sk) return undefined;
  const first = sk.sec.skills[0]?.id === skillId;
  const linked = first ? (sk.sec.pre ?? []).map((id) => c.byId.get(id)).filter((x): x is FlatSkill => !!x && x.order < sk.order).pop() : undefined;
  return linked ?? (sk.order > 0 ? c.skills[sk.order - 1] : undefined);
}

export type Plan = { warm: string[]; concepts: string[]; lessons: FlatSkill[]; mixed: string[]; waiting: number; quiz: boolean; consolidate: boolean };

export function planSession(s: AppState, now = Date.now()): Plan {
  const scale = s.settings.minutes / CFG.sessionMinutes;
  const today = dayNum(now);
  const due = dueCards(s, now);
  const skillDue = due.filter(([id]) => !id.startsWith('c:'));
  const normal = skillDue.filter(([, c]) => !c.low).map(([id]) => id);
  const low = skillDue.filter(([, c]) => c.low).map(([id]) => id);
  const cap = Math.max(3, Math.round(CFG.warmupMax * scale));
  const warm = normal.slice(0, cap);
  for (const id of low) { if (warm.length >= cap || warm.filter((w) => low.includes(w)).length >= CFG.warmupLowPriority) break; warm.push(id); }
  const concepts = due.filter(([id]) => id.startsWith('c:')).slice(0, 2).map(([id]) => id);

  // pacing: keep rolling accuracy near 80–85%
  const acc = accuracy(s);
  const backlog = normal.length - warm.filter((w) => normal.includes(w)).length;
  const consolidate = acc !== null && acc < CFG.accLow - 0.1 && today % 2 === 0 && Object.keys(s.cards).length > 4;
  const newCount = consolidate ? 0 : acc !== null && acc > CFG.accHigh + 0.05 && backlog === 0 && scale >= 1 ? 2 : 1;
  const lessons = nextNewSkills(s, newCount);

  // mixed set: today's new skill(s) plus older skills, weakest memory first
  const n = Math.max(4, Math.round(CFG.mixedCount * scale));
  const fresh = lessons.filter((l) => l.n > 0).map((l) => l.id);
  const nNew = fresh.length ? Math.round(n * CFG.mixedNewShare) : 0;
  const older = [
    ...normal.filter((id) => !warm.includes(id)),
    ...Object.entries(s.cards).filter(([id, c]) => !id.startsWith('c:') && !c.low && !warm.includes(id) && !normal.includes(id))
      .sort((a, b) => retrievability(a[1], now) - retrievability(b[1], now)).map(([id]) => id),
    ...warm, ...low,
  ].filter((id, i, arr) => arr.indexOf(id) === i && !fresh.includes(id));
  const picks: string[] = [];
  for (let i = 0; i < nNew; i++) picks.push(fresh[i % fresh.length]);
  for (let i = 0; picks.length < n && older.length; i++) picks.push(older[i % older.length]);
  // with nothing older to mix in yet, keep the set short rather than repeat one skill
  const mixed = interleave(picks);

  const learnedCount = Object.values(s.cards).filter((c) => !c.low).length;
  const quiz = learnedCount >= 6 && today - s.lastQuizDay >= CFG.weeklyQuizEveryDays;
  return { warm, concepts, lessons, mixed, waiting: Math.max(0, backlog), quiz, consolidate };
}

/** Order so that no two neighbours share a skill, where possible. */
export function interleave(ids: string[]): string[] {
  const counts = new Map<string, number>();
  ids.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
  const out: string[] = [];
  while (out.length < ids.length) {
    const last = out[out.length - 1];
    const next = [...counts.entries()].filter(([id, c]) => c > 0 && id !== last).sort((a, b) => b[1] - a[1])[0] ?? [...counts.entries()].find(([, c]) => c > 0)!;
    out.push(next[0]);
    counts.set(next[0], next[1] - 1);
  }
  return out;
}

export function startSession(plan: Plan): Session {
  const steps: Step[] = [
    { k: 'sprint' },
    ...plan.warm.map((skill): Step => ({ k: 'warm', skill })),
    ...plan.concepts.map((id): Step => ({ k: 'concept', id })),
    ...plan.lessons.map((l): Step => ({ k: 'lesson', skill: l.id })),
    ...plan.mixed.map((skill): Step => ({ k: 'mixed', skill })),
  ];
  const secForExplain = plan.lessons[0]?.sec.id ?? (plan.mixed[0] ? plan.mixed[0].split('.')[0] : undefined);
  if (secForExplain) steps.push({ k: 'explain', sec: secForExplain });
  steps.push({ k: 'wrap' });
  const session: Session = { day: dayNum(), steps, at: 0, startedAt: Date.now(), right: 0, total: 0, learned: [], waiting: plan.waiting };
  update((s) => { s.session = session; });
  return session;
}

export function startQuiz(): Session {
  const s = getState();
  const ids = Object.entries(s.cards).filter(([id, c]) => !id.startsWith('c:') && !c.low).map(([id]) => id).sort(() => Math.random() - 0.5).slice(0, CFG.weeklyQuizCount);
  const session: Session = { day: dayNum(), steps: [...interleave(ids).map((skill): Step => ({ k: 'quiz', skill })), { k: 'wrap' }], at: 0, startedAt: Date.now(), right: 0, total: 0, learned: [], waiting: 0, quiz: true };
  update((st) => { st.session = session; st.lastQuizDay = dayNum(); });
  return session;
}

export function advance(insert?: Step[]) {
  update((s) => {
    if (!s.session) return;
    const steps = [...s.session.steps];
    if (insert?.length) steps.splice(s.session.at + 1, 0, ...insert);
    s.session = { ...s.session, steps, at: s.session.at + 1 };
  });
}

export function lessonDone(skill: FlatSkill) {
  update((s) => {
    s.lessons = { ...s.lessons, [skill.id]: dayNum() };
    const next = nextNewSkills({ ...s, lessons: { ...s.lessons, [skill.id]: dayNum() } }, 1)[0];
    s.cursor = next?.id ?? null;
    const d = { ...(s.days[dayKey()] ?? { ms: 0, done: false, right: 0, total: 0, learned: 0 }) };
    d.learned++;
    s.days = { ...s.days, [dayKey()]: d };
    if (s.session) s.session = { ...s.session, learned: [...s.session.learned, skill.id] };
  });
}

/** A lesson that missed the standard is not learned: it comes back next session, and today's mixed set drops it. */
export function lessonFailed(skillId: string) {
  update((s) => {
    s.retakes = { ...s.retakes, [skillId]: (s.retakes[skillId] ?? 0) + 1 };
    if (s.session) {
      const at = s.session.at;
      s.session = { ...s.session, steps: s.session.steps.filter((st, i) => i <= at || !(st.k === 'mixed' && st.skill === skillId)) };
    }
  });
}

export function finishSession() {
  update((s) => {
    if (s.session && !s.session.quiz) {
      const d = { ...(s.days[dayKey()] ?? { ms: 0, done: false, right: 0, total: 0, learned: 0 }) };
      d.done = true;
      s.days = { ...s.days, [dayKey()]: d };
    }
    s.session = undefined;
  });
}

export const dueTomorrow = (s: AppState) => dueCards(s, Date.now() + DAY).filter(([id]) => !id.startsWith('c:')).map(([id]) => id);
export const daysPractised = (s: AppState) => Object.values(s.days).filter((d) => d.done).length;
