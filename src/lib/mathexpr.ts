// Answer checking by mathematical equivalence, not exact text.
// Shared by the content pipeline (to decide what is auto-gradable) and the app.

type Env = Record<string, number>;
type Ev = (env: Env) => number;

const FUNCS = ['sqrt', 'cbrt', 'abs', 'pi'];
const UNIT2 = new Set(['cm', 'ft', 'in', 'lb', 'mi', 'oz', 'kg', 'km', 'mm', 'yd', 'pt', 'qt', 'hr', 'sq', 'ml', 'mg', 'kl', 'dl', 'cl']);

// Words that may appear in an auto-gradable answer and are ignored (units).
export const UNIT_WORDS = new Set(
  ('feet foot ft inches inch in yards yard yd miles mile mi meters meter centimeters centimeter cm millimeters millimeter mm ' +
    'kilometers kilometer km liters liter milliliters milliliter ml grams gram kilograms kilogram kg milligrams milligram mg ' +
    'pounds pound lb lbs ounces ounce oz gallons gallon quarts quart pints pint cups cup tons ton ' +
    'dollars dollar cents cent hours hour hr minutes minute min seconds second sec days day weeks week months month years year ' +
    'square sq cubic units unit degrees degree mph per percent each')
    .split(' '),
);

export function normalize(raw: string): string {
  let s = raw
    .replace(/[−–—‒﹣－]/g, '-')
    .replace(/[×·⋅∗•]/g, '*')
    .replace(/÷/g, '/')
    .replace(/[⁡⁢⁣⁤​       ]/g, ' ')
    .replace(/[“”"']/g, '')
    .replace(/π/g, ' pi ')
    .replace(/√/g, ' sqrt ')
    .replace(/≤|=<|<=/g, '≤')
    .replace(/≥|=>|>=/g, '≥')
    .replace(/≠|!=/g, '≠')
    .replace(/[$°]/g, '')
    .replace(/[{[]/g, '(')
    .replace(/[}\]]/g, ')')
    .toLowerCase();
  // thousands separators: 5,280 -> 5280 (only when grouped exactly in threes)
  s = s.replace(/(?<![\d.,])(\d{1,3}(?:,\d{3})+)(?![\d])/g, (m) => m.replace(/,/g, ''));
  // mixed numbers: 2 1/3 -> (2+1/3)
  s = s.replace(/(?<![\d./^])(\d+)\s+(\d+)\s*\/\s*(\d+)(?![\d.^])/g, '($1+$2/$3)');
  s = s.replace(/\b(?:or|and)\b/g, ',').replace(/;/g, ',');
  // percent
  s = s.replace(/(\d+(?:\.\d+)?|\))\s*%/g, '$1/100');
  s = s.replace(/%/g, '');
  // absolute value bars: alternate open/close
  let open = false;
  s = s.replace(/\|/g, () => ((open = !open) ? ' abs(' : ')'));
  // drop unit words
  s = s.replace(/[a-z]+/g, (w) => {
    if (FUNCS.includes(w)) return w;
    if (w.length === 1) return w;
    if (UNIT_WORDS.has(w) || (w.length === 2 && UNIT2.has(w)) || w.length >= 3) {
      // keep runs that embed a function name, e.g. "2sqrt3" is tokenised later
      for (const f of FUNCS) if (w.includes(f)) return w;
      return ' ';
    }
    return w;
  });
  return s.replace(/\s+/g, ' ').replace(/^[\s,.]+|[\s,.]+$/g, '').replace(/,\s*,/g, ',');
}

type Tok = { t: 'num' | 'id' | 'fn' | 'op'; v: string };

function tokenize(s: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === ' ') { i++; continue; }
    const num = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (num) { out.push({ t: 'num', v: num[0] }); i += num[0].length; continue; }
    if (/[a-z]/.test(c)) {
      const f = FUNCS.find((fn) => s.startsWith(fn, i));
      if (f) { out.push({ t: f === 'pi' ? 'id' : 'fn', v: f }); i += f.length; continue; }
      out.push({ t: 'id', v: c }); i++; continue;
    }
    if ('+-*/^()'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
    throw new Error('bad char ' + c);
  }
  return out;
}

function parseExpr(src: string): { ev: Ev; vars: Set<string> } {
  const toks = tokenize(src);
  if (!toks.length) throw new Error('empty');
  let p = 0;
  const vars = new Set<string>();
  const peek = () => toks[p];
  const isOp = (v: string) => peek()?.t === 'op' && peek().v === v;

  function expr(): Ev {
    let l = term();
    while (isOp('+') || isOp('-')) {
      const op = toks[p++].v;
      const a = l, r = term();
      l = op === '+' ? (e) => a(e) + r(e) : (e) => a(e) - r(e);
    }
    return l;
  }
  function startsFactor(): boolean {
    const t = peek();
    return !!t && (t.t === 'num' || t.t === 'id' || t.t === 'fn' || (t.t === 'op' && t.v === '('));
  }
  function term(): Ev {
    let l = unary();
    for (;;) {
      if (isOp('*')) { p++; const a = l, r = unary(); l = (e) => a(e) * r(e); }
      else if (isOp('/')) { p++; const a = l, r = unary(); l = (e) => a(e) / r(e); }
      else if (startsFactor()) { const a = l, r = power(); l = (e) => a(e) * r(e); }
      else return l;
    }
  }
  function unary(): Ev {
    if (isOp('-')) { p++; const r = unary(); return (e) => -r(e); }
    if (isOp('+')) { p++; return unary(); }
    return power();
  }
  function power(): Ev {
    const b = primary();
    if (isOp('^')) {
      p++;
      const x = unary();
      return (e) => {
        const bv = b(e), xv = x(e);
        if (bv < 0 && !Number.isInteger(xv)) {
          // odd roots of negatives, e.g. (-8)^(1/3)
          const inv = 1 / xv;
          if (Math.abs(inv - Math.round(inv)) < 1e-9 && Math.round(inv) % 2 !== 0) return -Math.pow(-bv, xv);
        }
        return Math.pow(bv, xv);
      };
    }
    return b;
  }
  function primary(): Ev {
    const t = toks[p++];
    if (!t) throw new Error('unexpected end');
    if (t.t === 'num') { const n = parseFloat(t.v); return () => n; }
    if (t.t === 'id') {
      if (t.v === 'pi') return () => Math.PI;
      vars.add(t.v);
      return (e) => e[t.v];
    }
    if (t.t === 'fn') {
      const a = power();
      if (t.v === 'sqrt') return (e) => Math.sqrt(a(e));
      if (t.v === 'cbrt') return (e) => Math.cbrt(a(e));
      return (e) => Math.abs(a(e));
    }
    if (t.v === '(') {
      const r = expr();
      if (!isOp(')')) throw new Error('missing )');
      p++;
      return r;
    }
    throw new Error('unexpected ' + t.v);
  }
  const ev = expr();
  if (p < toks.length) throw new Error('trailing ' + toks[p].v);
  return { ev, vars };
}

type Side = { ev: Ev; vars: Set<string>; lone: string | null; src: string };
type Rel = { kind: 'rel'; sides: Side[]; ops: string[] };
type Tuple = { kind: 'tuple'; items: Item[] };
type Item = Rel | Tuple;
export type Parsed = { items: Item[] };

function splitTop(s: string, seps: RegExp): { parts: string[]; ops: string[] } {
  const parts: string[] = [];
  const ops: string[] = [];
  let depth = 0, cur = '';
  for (const c of s) {
    if (c === '(') depth++;
    if (c === ')') depth--;
    if (depth === 0 && seps.test(c)) { parts.push(cur); ops.push(c); cur = ''; }
    else cur += c;
  }
  parts.push(cur);
  return { parts, ops };
}

function wrapped(s: string): string | null {
  if (!s.startsWith('(') || !s.endsWith(')')) return null;
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++;
    if (s[i] === ')') depth--;
    if (depth === 0 && i < s.length - 1) return null;
  }
  return s.slice(1, -1);
}

function parseItem(raw: string): Item {
  const s = raw.trim();
  const inner = wrapped(s);
  if (inner !== null) {
    const { parts } = splitTop(inner, /,/);
    if (parts.length > 1) return { kind: 'tuple', items: parts.map(parseItem) };
  }
  const { parts, ops } = splitTop(s, /[=<>≤≥≠]/);
  const sides = parts.map((p0) => {
    const { ev, vars } = parseExpr(p0);
    const t = p0.trim();
    return { ev, vars, lone: /^[a-z]$/.test(t) ? t : null, src: t };
  });
  return { kind: 'rel', sides, ops };
}

export function parseAnswer(raw: string): Parsed {
  const s = normalize(raw);
  if (!s) throw new Error('empty');
  const { parts } = splitTop(s, /,/);
  return { items: parts.filter((x) => x.trim()).map(parseItem) };
}

export function canParse(raw: string): boolean {
  try {
    const p = parseAnswer(raw);
    return p.items.length > 0;
  } catch {
    return false;
  }
}

const SAMPLES = [
  [1.3712, 2.7183, 0.6931, 3.1416, 1.6180, 2.2361, 0.5772, 1.4142],
  [2.2907, 0.8415, 1.7321, 0.4343, 3.6056, 1.2599, 2.6458, 0.9093],
  [-1.5321, 1.9021, -0.7071, 2.4495, -2.1544, 0.3679, 1.1447, -1.8171],
];
function env(trial: number): Env {
  const e: Env = {};
  for (let i = 0; i < 26; i++) e[String.fromCharCode(97 + i)] = SAMPLES[trial][(i * 3 + trial) % 8] + i * 0.0731;
  return e;
}
const close = (a: number, b: number) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));

function sameValue(a: Ev, b: Ev): boolean {
  let ok = 0;
  for (let t = 0; t < 3; t++) {
    const e = env(t);
    const x = a(e), y = b(e);
    if (!Number.isFinite(x) && !Number.isFinite(y)) continue;
    if (!Number.isFinite(x) || !Number.isFinite(y) || !close(x, y)) return false;
    ok++;
  }
  return ok > 0;
}

function proportional(a: Ev, b: Ev, positive: boolean): boolean {
  let k: number | null = null;
  for (let t = 0; t < 3; t++) {
    const e = env(t);
    const x = a(e), y = b(e);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    if (Math.abs(x) < 1e-9 || Math.abs(y) < 1e-9) return false;
    const r = y / x;
    if (k === null) k = r;
    else if (!close(k, r)) return false;
  }
  return k !== null && (!positive || k > 0);
}

const FLIP: Record<string, string> = { '<': '>', '>': '<', '≤': '≥', '≥': '≤', '=': '=', '≠': '≠' };

function relEqual(E: Rel, U: Rel): boolean {
  if (E.sides.length === 1) {
    if (U.sides.length === 1) return sameValue(E.sides[0].ev, U.sides[0].ev);
    // user wrote "x = 5" for an expected bare "5"
    if (U.sides.length === 2 && U.ops[0] === '=') {
      const [l, r] = U.sides;
      if (l.lone && !E.sides[0].vars.has(l.lone)) return sameValue(E.sides[0].ev, r.ev);
      if (r.lone && !E.sides[0].vars.has(r.lone)) return sameValue(E.sides[0].ev, l.ev);
    }
    return false;
  }
  if (E.sides.length >= 2 && E.ops.every((o) => o === '=') && E.sides.every((x) => x.vars.size === 0)) {
    // a number sentence such as 32 + 54 = 86: accept the result alone, or the sentence
    const val = E.sides[E.sides.length - 1].ev;
    return U.ops.every((o) => o === '=') && U.sides.every((x) => x.vars.size === 0 && sameValue(val, x.ev));
  }
  if (E.sides.length === 2) {
    const op = E.ops[0];
    const eLone = E.sides[0].lone && !E.sides[1].vars.has(E.sides[0].lone) ? 0 : E.sides[1].lone && !E.sides[0].vars.has(E.sides[1].lone) ? 1 : -1;
    if (eLone >= 0) {
      // solved form: var (op) value. The user must also give solved form (or, for "=", just the value).
      const v = E.sides[eLone].lone!;
      const val = E.sides[1 - eLone];
      const eop = eLone === 0 ? op : FLIP[op];
      if (U.sides.length === 1) return op === '=' && !U.sides[0].vars.has(v) && sameValue(val.ev, U.sides[0].ev);
      if (U.sides.length !== 2) return false;
      const uLone = U.sides[0].lone === v ? 0 : U.sides[1].lone === v ? 1 : -1;
      if (uLone < 0) return false;
      const uop = uLone === 0 ? U.ops[0] : FLIP[U.ops[0]];
      return uop === eop && sameValue(val.ev, U.sides[1 - uLone].ev);
    }
    if (U.sides.length !== 2) return false;
    const dE: Ev = (e) => E.sides[0].ev(e) - E.sides[1].ev(e);
    const dU: Ev = (e) => U.sides[0].ev(e) - U.sides[1].ev(e);
    const dUr: Ev = (e) => -dU(e);
    if (op === '=' || op === '≠') {
      if (U.ops[0] !== op) return false;
      // same sides in either order, or the same equation rearranged
      return proportional(dE, dU, false);
    }
    if (U.ops[0] === op) return proportional(dE, dU, true);
    if (U.ops[0] === FLIP[op]) return proportional(dE, dUr, true);
    return false;
  }
  // compound inequality such as -2 < x ≤ 5
  if (U.sides.length !== E.sides.length) return false;
  const same = E.ops.every((o, i) => o === U.ops[i]) && E.sides.every((s, i) => sameValue(s.ev, U.sides[i].ev));
  if (same) return true;
  const n = E.sides.length;
  return E.ops.every((o, i) => FLIP[o] === U.ops[n - 2 - i]) && E.sides.every((s, i) => sameValue(s.ev, U.sides[n - 1 - i].ev));
}

function itemEqual(a: Item, b: Item): boolean {
  if (a.kind === 'tuple' || b.kind === 'tuple') {
    if (a.kind !== 'tuple' || b.kind !== 'tuple' || a.items.length !== b.items.length) return false;
    return a.items.every((x, i) => itemEqual(x, b.items[i]));
  }
  return relEqual(a, b);
}

function parsedEqual(E: Parsed, U: Parsed): boolean {
  if (E.items.length !== U.items.length) return false;
  if (E.items.every((x, i) => itemEqual(x, U.items[i]))) return true;
  // unordered match for lists of solutions
  const used = new Array(U.items.length).fill(false);
  return E.items.every((x) => {
    const j = U.items.findIndex((y, k) => !used[k] && itemEqual(x, y));
    if (j < 0) return false;
    used[j] = true;
    return true;
  });
}

/** True when `input` is mathematically equivalent to `expected`. */
export function equivalent(expected: string, input: string): boolean {
  let E: Parsed;
  try { E = parseAnswer(expected); } catch { return false; }
  const tries = [input];
  // "2,941" might be a list or one number; also try keeping commas as list separators
  if (/\d,\d{3}/.test(input)) tries.push(input.replace(/,/g, ', '));
  // a solved equation typed without the variable: handled in relEqual
  for (const t of tries) {
    try { if (parsedEqual(E, parseAnswer(t))) return true; } catch { /* try next */ }
  }
  // the user gave the percent as a bare number
  if (/%/.test(expected) && !/%/.test(input)) {
    try { if (parsedEqual(E, parseAnswer(input.replace(/(\d+(?:\.\d+)?)/, '$1%')))) return true; } catch { /* no */ }
  }
  return false;
}

export function normText(s: string): string {
  return s.toLowerCase().replace(/[−–—]/g, '-').replace(/\band\b/g, ' ').replace(/[^a-z0-9.\-/]/g, '');
}

export type CheckPart = { l?: string; k: 'expr' | 'text'; v: string };
export type Verdict = { ok: boolean; note?: 'unsimplified' | 'restated' | 'unparsed' };

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

/** Grade one answer part. `qx` are expressions that appear in the question itself. */
export function gradePart(part: CheckPart, input: string, qx: string[] = []): Verdict {
  const inp = input.trim();
  if (!inp) return { ok: false, note: 'unparsed' };
  if (part.k === 'text') {
    const a = normText(part.v), b = normText(inp);
    return { ok: a === b || (a.length > 3 && (a === b + 's' || a + 's' === b)) };
  }
  if (!canParse(inp)) return { ok: false, note: 'unparsed' };
  if (!equivalent(part.v, inp)) return { ok: false };
  const ni = normalize(inp).replace(/\s/g, ''), ne = normalize(part.v).replace(/\s/g, '');
  if (ni !== ne) {
    // typing the question back is not an answer
    if (qx.some((q) => normalize(q).replace(/\s/g, '') === ni)) return { ok: false, note: 'restated' };
    // expected a fraction in lowest terms
    const fe = /^\(?\(?(-?\d+)\)?\/\(?(\d+)\)?\)?$/.exec(ne), fi = /^(-?\d+)\/(\d+)$/.exec(ni);
    if (fi && gcd(+fi[1], +fi[2]) > 1 && (fe || /^-?\d+$/.test(ne))) return { ok: false, note: 'unsimplified' };
  }
  return { ok: true };
}
