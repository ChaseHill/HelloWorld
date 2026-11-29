import { beforeAll, describe, expect, it, vi } from 'vitest';
import { loadCatalog } from './content';
import { angleCheck, record, schedule } from './engine';
import { dayNum, getState, update } from './store';

const index = {
  built: 'test', license: 'x',
  books: [{ slug: 'b', title: 'B', subject: 'math', url: '', chapters: [{ n: 1, title: 'C', sections: [
    { id: 'm1', n: '1.1', title: 'S', key: 'm1.0', kc: 3, skills: [{ id: 'm1.0', title: 'Key', n: 5 }, { id: 'm1.1', title: 'Built on it', n: 5 }] },
  ] }] }],
};

beforeAll(async () => {
  vi.stubGlobal('fetch', async (url: string) => ({ ok: true, json: async () => (url.includes('index.json') ? index : {}) }));
  await loadCatalog();
});

describe('review credit to prerequisites', () => {
  it('pushes a nearly due keystone skill back once after an unaided correct answer on a skill built on it', () => {
    schedule('m1.0', 3);
    schedule('m1.1', 3);
    const soon = new Date(Date.now() + 86400000);
    // pretend both were last reviewed on an earlier day and the keystone is due tomorrow
    update((s) => {
      s.cards = { ...s.cards, 'm1.0': { ...s.cards['m1.0'], lastRated: dayNum() - 5, card: { ...s.cards['m1.0'].card, due: soon, scheduled_days: 6 } }, 'm1.1': { ...s.cards['m1.1'], lastRated: dayNum() - 5 } };
    });
    record('m1.1', 'item1', 3, 30000, 'warm');
    const key = getState().cards['m1.0'];
    expect(key.credited).toBe(true);
    expect(+key.card.due - +soon).toBe(3 * 86400000);
    // a second correct answer does not push it again
    update((s) => { s.cards = { ...s.cards, 'm1.1': { ...s.cards['m1.1'], lastRated: dayNum() - 1 } }; });
    record('m1.1', 'item2', 3, 30000, 'warm');
    expect(+getState().cards['m1.0'].card.due - +soon).toBe(3 * 86400000);
  });
  it('gives no credit for a miss or a helped answer', () => {
    update((s) => { s.cards = { ...s.cards, 'm1.0': { ...s.cards['m1.0'], credited: false, lastRated: dayNum() - 5 }, 'm1.1': { ...s.cards['m1.1'], lastRated: dayNum() - 1 } }; });
    const before = +getState().cards['m1.0'].card.due;
    record('m1.1', 'item3', 2, 30000, 'warm');
    expect(+getState().cards['m1.0'].card.due).toBe(before);
  });
});

describe('second angle', () => {
  it('offers a why-question only once a skill is at least Familiar', () => {
    update((s) => { s.cards = { ...s.cards, 'm1.1': { ...s.cards['m1.1'], learnedDay: dayNum() - 10, goodDays: [] } }; });
    expect(angleCheck(getState(), 'm1.1')).toBeNull();
    update((s) => { s.cards = { ...s.cards, 'm1.1': { ...s.cards['m1.1'], goodDays: [dayNum() - 3] } }; });
    expect(angleCheck(getState(), 'm1.1')).toMatch(/^c:m1:k[0-2]$/);
  });
});
