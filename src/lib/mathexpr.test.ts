import { describe, expect, it } from 'vitest';
import { canParse, equivalent, gradePart } from './mathexpr';

const yes = (e: string, u: string) => expect(equivalent(e, u), `${e} ~ ${u}`).toBe(true);
const no = (e: string, u: string) => expect(equivalent(e, u), `${e} !~ ${u}`).toBe(false);

describe('equivalent', () => {
  it('accepts equal values in different forms', () => {
    yes('x=5', '5'); yes('x=5', 'x = 5'); yes('x=5', '10/2'); yes('5', 'x=5');
    yes('n=−33', '-33'); yes('((1)/(2))', '0.5'); yes('(2+1/3)', '7/3'); yes('7/3', '2 1/3');
    yes('5280', '5,280'); yes('$45', '45'); yes('25%', '25'); yes('25%', '0.25'); yes('12 feet', '12');
    yes('3(x+2)', '3x+6'); yes('(x)^(2)-1', '(x-1)(x+1)'); yes('sqrt(8)', '2sqrt(2)'); yes('2π', '2pi');
  });
  it('rejects wrong values', () => {
    no('x=5', '6'); no('5.3', '5.28'); no('3x+6', '3x+5'); no('x=5', 'y=5');
  });
  it('does not accept the unsolved equation for a solved one', () => {
    no('n=-33', 'n-9=-42'); no('x=5', '2x=10');
  });
  it('handles inequalities', () => {
    yes('x>3', '3<x'); yes('x≤-2', 'x<=-2'); no('x>3', 'x<3'); no('x>3', 'x≥3');
    yes('-2<x≤5', '5>=x>-2'); no('-2<x≤5', '-2<x<5');
  });
  it('handles lists, pairs and general equations', () => {
    yes('2, 9, 241, 376', '2,9,241,376'); yes('x=2 or x=3', '3, 2'); yes('(2,3)', '(2, 3)'); no('(2,3)', '(3,2)');
    yes('2x+3y=6', '3y+2x=6'); yes('y=2x+1', '2x+1'); no('2x+3y=6', '2x+3y=7');
    yes('2,941', '2941'); yes('32 + 54 = 86', '86'); yes('32 + 54 = 86', '32+54=86'); no('32 + 54 = 86', '85');
  });
  it('parses or refuses', () => {
    expect(canParse('3x^2 - 2x + 1')).toBe(true);
    expect(canParse('((3)/(4))x')).toBe(true);
    expect(canParse('3 +')).toBe(false);
    expect(canParse('')).toBe(false);
  });
});

describe('gradePart', () => {
  it('flags unsimplified fractions and restated questions', () => {
    expect(gradePart({ k: 'expr', v: '((3)/(4))' }, '6/8')).toEqual({ ok: false, note: 'unsimplified' });
    expect(gradePart({ k: 'expr', v: '((3)/(4))' }, '3/4').ok).toBe(true);
    expect(gradePart({ k: 'expr', v: '12' }, '3*4', ['3*4'])).toEqual({ ok: false, note: 'restated' });
    expect(gradePart({ k: 'expr', v: '12' }, '12', ['3*4']).ok).toBe(true);
  });
  it('compares short text loosely', () => {
    expect(gradePart({ k: 'text', v: 'Ten thousands' }, 'ten thousands').ok).toBe(true);
    expect(gradePart({ k: 'text', v: 'yes' }, 'no').ok).toBe(false);
  });
});
