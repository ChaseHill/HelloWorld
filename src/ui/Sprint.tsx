// Fluency sprint: fast recall of basics, so they stop taking up attention in harder work.
// Facts are generated, not from the book. The sprint leans toward the families that are slow or shaky.
import { useEffect, useMemo, useRef, useState } from 'react';
import { CFG } from '../config';
import { recordSprint } from '../engine';
import { equivalent } from '../lib/mathexpr';
import { getState, type Fluency } from '../store';

type Fact = { fam: string; q: string; a: string };
const ri = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
const neg = (n: number) => (n < 0 ? `(−${-n})` : `${n}`);
const FRACS: [string, string][] = [['1/2', '0.5'], ['1/4', '0.25'], ['3/4', '0.75'], ['1/5', '0.2'], ['2/5', '0.4'], ['3/5', '0.6'], ['4/5', '0.8'], ['1/8', '0.125'], ['3/8', '0.375'], ['5/8', '0.625'], ['7/8', '0.875'], ['1/10', '0.1'], ['3/10', '0.3'], ['1/20', '0.05'], ['1/25', '0.04']];

export const FAMILIES: Record<string, { label: string; make: () => Fact }> = {
  mul: { label: 'Times tables', make: () => { const a = ri(3, 12), b = ri(3, 12); return { fam: 'mul', q: `${a} × ${b}`, a: `${a * b}` }; } },
  div: { label: 'Division facts', make: () => { const a = ri(3, 12), b = ri(3, 12); return { fam: 'div', q: `${a * b} ÷ ${a}`, a: `${b}` }; } },
  signs: { label: 'Adding and subtracting with signs', make: () => { const a = ri(-12, 12), b = ri(-12, 12), plus = Math.random() < 0.5; return { fam: 'signs', q: `${a < 0 ? `−${-a}` : a} ${plus ? '+' : '−'} ${neg(b)}`, a: `${plus ? a + b : a - b}` }; } },
  signmul: { label: 'Multiplying and dividing with signs', make: () => { const a = ri(2, 9) * pick([1, -1]), b = ri(2, 9) * pick([1, -1]); return Math.random() < 0.5 ? { fam: 'signmul', q: `${neg(a)} × ${neg(b)}`, a: `${a * b}` } : { fam: 'signmul', q: `${neg(a * b)} ÷ ${neg(a)}`, a: `${b}` }; } },
  fracdec: { label: 'Fractions as decimals', make: () => { const [f, d] = pick(FRACS); return Math.random() < 0.5 ? { fam: 'fracdec', q: `${f} as a decimal`, a: d } : { fam: 'fracdec', q: `${d} as a fraction`, a: f }; } },
  percent: { label: 'Percents', make: () => { const [f, d] = pick(FRACS); const p = `${+(parseFloat(d) * 100).toFixed(1)}`; const k = ri(0, 2); return k === 0 ? { fam: 'percent', q: `${p}% as a decimal`, a: d } : k === 1 ? { fam: 'percent', q: `${f} as a percent`, a: p } : (() => { const base = pick([20, 40, 50, 80, 120, 200]); const pc = pick([10, 20, 25, 50, 75]); return { fam: 'percent', q: `${pc}% of ${base}`, a: `${(pc * base) / 100}` }; })(); } },
  squares: { label: 'Squares and square roots', make: () => { const n = ri(2, 15); return Math.random() < 0.5 ? { fam: 'squares', q: `${n}²`, a: `${n * n}` } : { fam: 'squares', q: `√${n * n}`, a: `${n}` }; } },
  tens: { label: 'Multiplying and dividing by powers of ten', make: () => { const mult = Math.random() < 0.5; const x = mult ? pick([3.2, 45, 0.07, 6, 128, 0.5, 9.75]) : pick([32, 45, 6, 128, 7.5, 250]); const p = mult ? pick([10, 100, 1000]) : pick([10, 100]); return mult ? { fam: 'tens', q: `${x} × ${p}`, a: `${+(x * p).toFixed(4)}` } : { fam: 'tens', q: `${x} ÷ ${p}`, a: `${+(x / p).toFixed(6)}` }; } },
  fracadd: { label: 'Simple fraction sums', make: () => { const d = pick([2, 3, 4, 5, 6, 8]); const a = ri(1, d - 1), b = ri(1, d - 1); return { fam: 'fracadd', q: `${a}/${d} + ${b}/${d}`, a: `${a + b}/${d}` }; } },
};

function weight(f: Fluency | undefined): number {
  if (!f || f.n < 3) return 2.5;
  return 1 + 4 * (1 - f.right) + Math.min(2, f.ms / 4000);
}

export function Sprint({ onDone }: { onDone: () => void }) {
  const fluency = useMemo(() => getState().fluency, []);
  const next = (avoid?: string): Fact => {
    const fams = Object.keys(FAMILIES);
    const total = fams.reduce((a, k) => a + weight(fluency[k]), 0);
    for (let tries = 0; tries < 8; tries++) {
      let r = Math.random() * total;
      const fam = fams.find((k) => (r -= weight(fluency[k])) <= 0) ?? fams[0];
      const fact = FAMILIES[fam].make();
      if (fact.q !== avoid) return fact;
    }
    return FAMILIES.mul.make();
  };
  const [stage, setStage] = useState<'ready' | 'run' | 'end'>('ready');
  const [fact, setFact] = useState<Fact>(() => next());
  const [val, setVal] = useState('');
  const [left, setLeft] = useState(CFG.sprintSeconds);
  const [flash, setFlash] = useState<string | null>(null);
  const results = useRef<{ fam: string; ok: boolean; ms: number }[]>([]);
  const retry = useRef<Fact[]>([]);
  const t0 = useRef(Date.now());
  const since = useRef(0);

  useEffect(() => {
    if (stage !== 'run') return;
    const id = setInterval(() => setLeft((x) => x - 1), 1000);
    return () => clearInterval(id);
  }, [stage]);
  useEffect(() => { if (left <= 0 && stage === 'run') { recordSprint(results.current); setStage('end'); } }, [left, stage]);

  const advance = () => {
    since.current++;
    // a missed fact comes back after two others
    const again = since.current >= 2 && retry.current.length ? retry.current.shift() : undefined;
    if (again) since.current = 0;
    setFact(again ?? next(fact.q)); setVal(''); setFlash(null); t0.current = Date.now();
  };
  const submit = (v: string) => {
    if (!v.trim() || flash) return;
    const ok = equivalent(fact.a, v);
    results.current.push({ fam: fact.fam, ok, ms: Date.now() - t0.current });
    if (ok) advance();
    else { retry.current.push(fact); setFlash(fact.a); setTimeout(advance, 1400); }
  };
  const key = (k: string) => {
    if (flash) return;
    const v = k === '⌫' ? val.slice(0, -1) : val + k;
    setVal(v);
    // accept as soon as it is exactly right, so there is no key to press between facts
    if (k !== '⌫' && v.replace('−', '-') === fact.a) submit(v);
  };

  if (stage === 'ready') return (
    <div className="card">
      <p className="chip">Fluency sprint</p>
      <h2>{CFG.sprintSeconds} seconds of basics, as fast as you can stay accurate</h2>
      <p className="muted">Times tables, signs, fractions, decimals and percents. When these are instant, your attention is free for the real problem. It leans toward the ones you are slow or shaky on. Not graded into your reviews.</p>
      <div className="actions">
        <button className="btn primary" onClick={() => { t0.current = Date.now(); setStage('run'); }}>Go</button>
        <div className="row"><button className="btn ghost" onClick={onDone}>Skip today</button></div>
      </div>
    </div>
  );

  if (stage === 'end') {
    const r = results.current, right = r.filter((x) => x.ok).length;
    const byFam = Object.keys(FAMILIES).map((k) => ({ k, all: r.filter((x) => x.fam === k) })).filter((x) => x.all.length);
    const weak = byFam.filter((x) => x.all.some((y) => !y.ok)).map((x) => FAMILIES[x.k].label);
    const prev = getState().sprints.slice(-2, -1)[0];
    return (
      <div className="card">
        <p className="chip">Fluency sprint</p>
        <h2>{right} right out of {r.length}</h2>
        {prev && <p className="muted">Last time: {prev.right} right out of {prev.total}.</p>}
        {weak.length > 0 ? <p>Missed in: {weak.join('; ')}. Those come up more often next time.</p> : r.length > 0 && <p>No misses. Next time, push the pace.</p>}
        <div className="actions"><button className="btn primary" onClick={onDone}>Continue</button></div>
      </div>
    );
  }

  return (
    <div className="sprint">
      <div className="sprint-top"><span className="chip">Fluency sprint</span><b aria-live="off">{left}s</b></div>
      <div className={`sprint-q ${flash ? 'miss' : ''}`}>{fact.q}</div>
      <div className="sprint-a" aria-live="polite">{flash ? <span>= {flash}</span> : val || <i>?</i>}</div>
      <div className="sprint-keys">
        {['7', '8', '9', '4', '5', '6', '1', '2', '3', '−', '0', '.', '/', '⌫'].map((k) => <button key={k} className={/\d/.test(k) ? 'key num' : 'key'} onClick={() => key(k)} aria-label={k === '⌫' ? 'Delete' : k === '−' ? 'minus' : k}>{k}</button>)}
        <button className="key ok" onClick={() => submit(val)}>OK</button>
      </div>
    </div>
  );
}
