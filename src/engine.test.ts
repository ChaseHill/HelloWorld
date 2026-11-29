import { describe, expect, it } from 'vitest';
import { interleave, mastery, ratingFor } from './engine';

describe('engine', () => {
  it('rates from what happened', () => {
    expect(ratingFor(false, false, 5000)).toBe(1);
    expect(ratingFor(true, true, 5000)).toBe(2);
    expect(ratingFor(true, false, 60000)).toBe(3);
    expect(ratingFor(true, false, 5000)).toBe(4);
  });
  it('never puts the same skill twice in a row when it can avoid it', () => {
    const out = interleave(['a', 'a', 'a', 'b', 'b', 'c', 'c', 'd']);
    expect(out).toHaveLength(8);
    out.forEach((x, i) => { if (i) expect(x).not.toBe(out[i - 1]); });
  });
  it('needs several unaided days, well apart, for Mastered', () => {
    const card = {} as never;
    expect(mastery(undefined)).toBe('New');
    expect(mastery({ card, learnedDay: 10, goodDays: [10], missRun: 0 })).toBe('Learning');
    expect(mastery({ card, learnedDay: 10, goodDays: [10, 11], missRun: 0 })).toBe('Familiar');
    expect(mastery({ card, learnedDay: 10, goodDays: [10, 14], missRun: 0 })).toBe('Familiar');
    expect(mastery({ card, learnedDay: 10, goodDays: [10, 13, 18], missRun: 0 })).toBe('Mastered');
  });
});
