// KenKen-style cooldown: a small reward after the session, never a replacement for it.
import { useMemo, useState } from 'react';
import { update } from '../store';
import { dayNum } from '../store';

type Cage = { cells: number[]; op: '+' | '−' | '×' | '÷' | ''; target: number };
type Puzzle = { n: number; solution: number[]; cages: Cage[] };

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

function cageOk(c: Cage, v: number[]): boolean {
  const vals = c.cells.map((i) => v[i]);
  const full = vals.every((x) => x > 0);
  if (c.op === '') return !full || vals[0] === c.target;
  if (c.op === '+') { const s = vals.reduce((a, b) => a + b, 0); return full ? s === c.target : s < c.target; }
  if (c.op === '×') { const p = vals.reduce((a, b) => a * (b || 1), 1); return full ? p === c.target : c.target % p === 0; }
  if (!full) return true;
  const [a, b] = [Math.max(...vals), Math.min(...vals)];
  return c.op === '−' ? a - b === c.target : a / b === c.target;
}

function countSolutions(n: number, cages: Cage[], limit = 2): number {
  const v = new Array(n * n).fill(0);
  const cageOf = new Array<Cage>(n * n);
  cages.forEach((c) => c.cells.forEach((i) => { cageOf[i] = c; }));
  let found = 0;
  const go = (i: number) => {
    if (found >= limit) return;
    if (i === n * n) { found++; return; }
    const r = Math.floor(i / n), col = i % n;
    for (let d = 1; d <= n; d++) {
      let ok = true;
      for (let k = 0; k < n && ok; k++) if (v[r * n + k] === d || v[k * n + col] === d) ok = false;
      if (!ok) continue;
      v[i] = d;
      if (cageOk(cageOf[i], v)) go(i + 1);
      v[i] = 0;
    }
  };
  go(0);
  return found;
}

function generate(n: number): Puzzle {
  for (;;) {
    const rows = shuffle([...Array(n).keys()]), cols = shuffle([...Array(n).keys()]), sym = shuffle([...Array(n).keys()].map((x) => x + 1));
    const solution = Array.from({ length: n * n }, (_, i) => sym[(rows[Math.floor(i / n)] + cols[i % n]) % n]);
    const owner = new Array(n * n).fill(-1);
    const cages: Cage[] = [];
    for (const start of shuffle([...Array(n * n).keys()])) {
      if (owner[start] >= 0) continue;
      const cells = [start];
      owner[start] = cages.length;
      const size = [1, 2, 2, 2, 3, 3][Math.floor(Math.random() * 6)];
      while (cells.length < size) {
        const opts = cells.flatMap((c) => [c - n, c + n, c % n ? c - 1 : -1, c % n < n - 1 ? c + 1 : -1]).filter((x) => x >= 0 && x < n * n && owner[x] < 0);
        if (!opts.length) break;
        const pickd = opts[Math.floor(Math.random() * opts.length)];
        owner[pickd] = cages.length; cells.push(pickd);
      }
      const vals = cells.map((i) => solution[i]);
      let op: Cage['op'] = '', target = vals[0];
      if (cells.length === 2) {
        const [a, b] = [Math.max(...vals), Math.min(...vals)];
        const ops = shuffle<Cage['op']>(['+', '−', '×', ...(a % b === 0 ? ['÷' as const] : [])]);
        op = ops[0];
        target = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b;
      } else if (cells.length > 2) {
        op = Math.random() < 0.5 ? '+' : '×';
        target = op === '+' ? vals.reduce((x, y) => x + y, 0) : vals.reduce((x, y) => x * y, 1);
      }
      cages.push({ cells: cells.sort((x, y) => x - y), op, target });
    }
    if (cages.filter((c) => c.cells.length === 1).length <= 2 && countSolutions(n, cages) === 1) return { n, solution, cages };
  }
}

export function KenKen({ onExit }: { onExit: () => void }) {
  const [n, setN] = useState(4);
  const [seed, setSeed] = useState(0);
  const puzzle = useMemo(() => generate(n), [n, seed]);
  const [vals, setVals] = useState<number[]>(() => new Array(16).fill(0));
  const [sel, setSel] = useState(0);
  const v = vals.length === n * n ? vals : new Array(n * n).fill(0);
  const cageOf = useMemo(() => { const m = new Array<number>(n * n); puzzle.cages.forEach((c, i) => c.cells.forEach((x) => { m[x] = i; })); return m; }, [puzzle]);
  const solved = v.every((x, i) => x === puzzle.solution[i]);
  const reset = (size = n) => { setVals(new Array(size * size).fill(0)); setSel(0); };
  const put = (d: number) => {
    const next = v.map((x, i) => (i === sel ? d : x));
    setVals(next);
    if (next.every((x, i) => x === puzzle.solution[i])) update((s) => { s.kenken = { day: dayNum(), solved: true }; });
  };
  const clash = (i: number) => v[i] > 0 && v.some((x, j) => j !== i && x === v[i] && (Math.floor(j / n) === Math.floor(i / n) || j % n === i % n));

  return (
    <div className="session">
      <header className="bar"><button className="icon" onClick={onExit} aria-label="Back">✕</button><span className="part">Cooldown</span></header>
      <main>
        <h2>KenKen</h2>
        <p className="muted small">Fill each row and column with 1 to {n}, no repeats. Each outlined group must make its target with its operation.</p>
        <div className="kk" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }} role="grid" aria-label="KenKen grid">
          {v.map((x, i) => {
            const c = cageOf[i], cage = puzzle.cages[c];
            const b = (j: number, ok: boolean) => (ok && cageOf[j] === c ? '1px solid var(--line)' : '3px solid var(--ink)');
            return (
              <button key={i} role="gridcell" className={`kk-c ${i === sel ? 'sel' : ''} ${clash(i) ? 'clash' : ''}`} onClick={() => setSel(i)} aria-label={`Row ${Math.floor(i / n) + 1}, column ${(i % n) + 1}${x ? ', ' + x : ', empty'}`}
                style={{ borderTop: b(i - n, i >= n), borderBottom: b(i + n, i < n * n - n), borderLeft: b(i - 1, i % n > 0), borderRight: b(i + 1, i % n < n - 1) }}>
                {cage.cells[0] === i && <span className="kk-t">{cage.target}{cage.op}</span>}
                {x || ''}
              </button>
            );
          })}
        </div>
        {solved ? <p className="msg good"><b>Solved.</b> Nicely done.</p> : (
          <div className="kk-keys">
            {Array.from({ length: n }, (_, i) => <button key={i} className="key num" onClick={() => put(i + 1)}>{i + 1}</button>)}
            <button className="key" onClick={() => put(0)} aria-label="Clear cell">⌫</button>
          </div>
        )}
        <div className="actions">
          <button className="btn primary" onClick={() => { setSeed(seed + 1); reset(); }}>New puzzle</button>
          <div className="row">
            <button className="btn ghost" onClick={() => { const m = n === 4 ? 5 : 4; setN(m); reset(m); }}>{n === 4 ? 'Try 5 × 5' : 'Back to 4 × 4'}</button>
            <button className="btn ghost" onClick={() => reset()}>Clear</button>
          </div>
        </div>
      </main>
    </div>
  );
}
